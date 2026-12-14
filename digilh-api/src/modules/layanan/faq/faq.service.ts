import { STATUS, STATUS_LABEL } from '@core/constants/status';
import { AppError, validateOrThrow } from '@core/utils/error';

import type { FaqCreateInput, FaqQueryFilter, FaqRow, FaqUpdateInput } from './faq.model';
import {
	countFaq,
	deleteFaq,
	findFaqById,
	findManyFaq,
	insertFaq,
	updateFaq
} from './faq.repository';

const DEFAULT_FAQ_SEED: (FaqCreateInput & { status: number })[] = [
	{
		kategori: 'Pengelolaan Sampah',
		pertanyaan: 'Bagaimana cara mengajukan permohonan pengangkutan sampah untuk kegiatan usaha?',
		jawaban:
			'Permohonan dapat diajukan secara langsung ke Kantor Dinas Lingkungan Hidup Kabupaten Lembata atau melalui kontak layanan resmi dengan melampirkan identitas pemohon dan estimasi volume timbulan sampah harian.',
		urutan: 1,
		status: STATUS.ACTIVE
	},
	{
		kategori: 'Pengaduan Lingkungan',
		pertanyaan: 'Bagaimana alur penanganan laporan atau pengaduan pencemaran lingkungan?',
		jawaban:
			'Laporan dapat dikirimkan melalui portal DigiLH pada menu Pengaduan. Tim Pengawas Lingkungan Hidup DLH Lembata akan melakukan verifikasi data pelapor, telaah dokumen, serta investigasi lapangan dalam 3x24 jam kerja.',
		urutan: 2,
		status: STATUS.ACTIVE
	},
	{
		kategori: 'Perizinan Lingkungan',
		pertanyaan:
			'Apa saja dokumen yang diperlukan untuk pengurusan Persetujuan Lingkungan (AMDAL / UKL-UPL)?',
		jawaban:
			'Pemrakarsa wajib melampirkan identitas badan usaha/pemohon, izin kesesuaian kegiatan pemanfaatan ruang (KKPR), rencana teknis usaha, serta dokumen kajian lingkungan (AMDAL/UKL-UPL/SPPL) sesuai skala usaha.',
		urutan: 3,
		status: STATUS.ACTIVE
	},
	{
		kategori: 'Umum',
		pertanyaan:
			'Di mana lokasi laboratorium lingkungan dan layanan uji kualitas air DLH Kabupaten Lembata?',
		jawaban:
			'Laboratorium Lingkungan Hidup berada di Kompleks Kantor Dinas Lingkungan Hidup Kabupaten Lembata, Lewoleba. Jam pelayanan teknis dibuka setiap hari kerja pukul 08.00 - 15.00 WITA.',
		urutan: 4,
		status: STATUS.ACTIVE
	}
];

export const getFaqList = async (filter?: FaqQueryFilter) => {
	const limit = filter?.limit ?? 10;
	const page = filter?.page ?? 1;

	let [items, total] = await Promise.all([findManyFaq({ filter }), countFaq({ filter })]);

	if (items.length === 0) {
		const totalInDb = await countFaq();
		if (totalInDb === 0) {
			for (const data of DEFAULT_FAQ_SEED) {
				await insertFaq({
					data: {
						kategori: data.kategori ?? 'Umum',
						pertanyaan: data.pertanyaan,
						jawaban: data.jawaban,
						urutan: data.urutan ?? 0,
						status: data.status ?? STATUS.ACTIVE
					}
				});
			}
			[items, total] = await Promise.all([findManyFaq({ filter }), countFaq({ filter })]);
		}
	}

	const totalPages = Math.ceil(total / limit) || 1;

	return {
		items,
		meta: {
			total,
			totalPages,
			currentPage: page,
			nextPage: page < totalPages ? page + 1 : null,
			prevPage: page > 1 ? page - 1 : null,
			limit
		}
	};
};

export const getFaqById = async (id: string): Promise<FaqRow> => {
	const item = await findFaqById({ id });
	if (!item) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'DATA_NOT_FOUND',
			message: 'FAQ tidak ditemukan.'
		});
	}
	return item;
};

export const createFaq = async (params: {
	data: FaqCreateInput;
	userId?: string;
}): Promise<FaqRow> => {
	return await insertFaq({
		data: {
			kategori: params.data.kategori ?? 'Umum',
			pertanyaan: params.data.pertanyaan,
			jawaban: params.data.jawaban,
			urutan: params.data.urutan ?? 0,
			status: STATUS.DRAFT,
			createdBy: params.userId,
			updatedBy: params.userId
		}
	});
};

export const modifyFaq = async (params: {
	id: string;
	data: FaqUpdateInput;
	userId?: string;
}): Promise<FaqRow> => {
	const { id, data, userId } = params;
	const updateData: Partial<FaqRow> = { ...data, updatedBy: userId };
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	const result = await updateFaq({
		id,
		data: updateData,
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.ACTIVE } }
	});

	if (result) return result;

	return validateOrThrow(() => getFaqById(id), {
		id,
		dataName: 'FAQ',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat diubah lagi`
	});
};

export const removeFaq = async (id: string): Promise<{ deleted: true }> => {
	const result = await deleteFaq({ id, query: { lt: { status: STATUS.ACTIVE } } });
	if (result) return { deleted: true };

	return validateOrThrow(() => getFaqById(id), {
		id,
		dataName: 'FAQ',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedErrorCode: 'FAQ_LOCKED',
		lockedStatusCode: 422,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};
