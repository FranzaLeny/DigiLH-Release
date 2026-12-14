import { STATUS } from '@core/constants/status';
import db from '@core/lib/db';
import { resolveOrThrow, unprocessableEntity, validateOrThrow } from '@core/utils/error';
import {
	decrementPenomoranNomorUrut,
	findPenomoranByIdForUpdate,
	incrementPenomoranNomorUrut
} from '@modules/umum/penomoran/penomoran.repository';
import { resolveTemplatePenomoran } from '@modules/umum/penomoran/penomoran.service';
import { WC_NO } from '@/core/constants/surat';

import type {
	SuratKeluarAgendaItem,
	SuratKeluarAgendaQuery,
	SuratKeluarInput,
	SuratKeluarInsert,
	SuratKeluarUpdateInput
} from './surat-keluar.model';
import {
	type CountSuratKeluarOptions,
	countSuratKeluar,
	deleteSuratKeluar,
	type FindManySuratKeluarOptions,
	findLatestSuratKeluarByPenomoran,
	findManySuratKeluar,
	findManySuratKeluarAgenda,
	findSuratKeluarById,
	findSuratKeluarByIdForUpdate,
	insertSuratKeluar,
	updateSuratKeluar
} from './surat-keluar.repository';

export type GetSuratKeluarListOptions = FindManySuratKeluarOptions & { page?: number };

export const getSuratKeluarList = async (options: GetSuratKeluarListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManySuratKeluar({ options: { ...findOptions, limit, offset } }),
		countSuratKeluar({ options: { ...findOptions } })
	]);

	const totalPages = Math.ceil(total / limit);

	return {
		items: data,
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

export const getSuratKeluarCount = async (options: CountSuratKeluarOptions) => {
	const result = await countSuratKeluar({ options });
	return { count: result };
};

export const getSuratKeluarById = async (id: string) => {
	return resolveOrThrow(() => findSuratKeluarById({ id }), { id, dataName: 'Surat Keluar' });
};

export const createSuratKeluar = async (data: SuratKeluarInput, userId: string) => {
	const tahun = parseInt(data.tanggal.split('-')[0], 10);
	const insertData: SuratKeluarInsert = {
		...data,
		tahun,
		status: STATUS.DRAFT,
		createdBy: userId,
		updatedBy: userId
	};
	return insertSuratKeluar({ data: insertData });
};

export const modifySuratKeluar = async (
	id: string,
	data: SuratKeluarUpdateInput,
	userId: string
) => {
	const updateData: Partial<SuratKeluarInsert> = { ...data, updatedBy: userId };
	if (data.tanggal) {
		updateData.tahun = parseInt(data.tanggal.split('-')[0], 10);
	}

	const isStatusUpdate =
		Object.keys(data).length > 0 && Object.keys(data).every((key) => key === 'status');

	const result = await updateSuratKeluar({
		id,
		data: updateData,
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.REGISTERED } }
	});

	if (result) return result;

	return validateOrThrow(() => findSuratKeluarById({ id }), {
		id,
		dataName: 'Surat Keluar',
		shouldLock: (check) => !!check && check.status >= STATUS.REGISTERED,
		lockedMessage: 'Data tidak dapat diubah karena sudah diregister.'
	});
};

export const removeSuratKeluar = async (id: string) => {
	const result = await deleteSuratKeluar({ id, query: { lt: { status: STATUS.REGISTERED } } });
	if (result) return { deleted: true };

	return validateOrThrow(() => findSuratKeluarById({ id }), {
		id,
		dataName: 'Surat Keluar',
		shouldLock: (check) => !!check && check.status >= STATUS.REGISTERED,
		lockedMessage: 'Data tidak dapat dihapus karena sudah diregister.'
	});
};

export const assignSuratKeluarRegisterNumber = async (id: string, userId: string) => {
	return await db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findSuratKeluarByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Surat Keluar',
			shouldError: (d) => d.status === STATUS.REGISTERED,
			errorCode: 'ALREADY_REGISTERED',
			errorMessage: 'Surat Keluar sudah diregister.',
			errorStatusCode: 422
		});

		const penomoran = await resolveOrThrow(
			() => findPenomoranByIdForUpdate({ id: current.penomoranId, client: tx }),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		const registerDate = current.tanggal;

		if (penomoran.tanggalTerakhir && registerDate < penomoran.tanggalTerakhir) {
			unprocessableEntity(
				`Tanggal surat (${registerDate}) tidak boleh lebih kecil dari tanggal surat terakhir yang diregister (${penomoran.tanggalTerakhir}).`
			);
		}

		const detail = await findSuratKeluarById({ id, client: tx });
		const resolvedTemplate = resolveTemplatePenomoran({
			documentTemplate: current.noTemplate,
			penomoranTemplate: penomoran.template,
			context: {
				tanggal: registerDate,
				klasifikasiKode: detail?.klasifikasi?.kode,
				kodeSkpd: penomoran.kodeSkpd || detail?.skpd?.kode,
				kodeJenisNaskah: detail?.penomoran?.jenisNaskah?.kode,
				sifat: detail?.sifat
			}
		});

		const updatedPenomoran = await resolveOrThrow(
			() =>
				incrementPenomoranNomorUrut({ id: current.penomoranId, tanggal: registerDate, client: tx }),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		const updateData: Partial<SuratKeluarInsert> = {
			noTemplate: resolvedTemplate,
			noUrut: updatedPenomoran.nomorUrut,
			status: STATUS.REGISTERED,
			updatedBy: userId,
			tanggal: registerDate
		};

		return resolveOrThrow(() => updateSuratKeluar({ id, data: updateData, client: tx }), {
			id,
			dataName: 'Surat Keluar'
		});
	});
};

export const revokeSuratKeluarRegisterNumber = async (id: string, userId: string) => {
	return await db.transaction(async (tx) => {
		const current = await resolveOrThrow(() => findSuratKeluarByIdForUpdate({ id, client: tx }), {
			id,
			dataName: 'Surat Keluar',
			shouldError: (d) => d.status !== STATUS.REGISTERED,
			errorCode: 'NOT_REGISTERED',
			errorMessage: 'Surat Keluar belum diregister.',
			errorStatusCode: 422
		});

		const penomoran = await resolveOrThrow(
			() => findPenomoranByIdForUpdate({ id: current.penomoranId, client: tx }),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		if (penomoran.nomorUrut !== current.noUrut) {
			unprocessableEntity(
				'Nomor urut tidak sesuai dengan penomoran terakhir. Harap unregister surat keluar dengan nomor urut terakhir terlebih dahulu.'
			);
		}

		const updateData: Partial<SuratKeluarInsert> = {
			noUrut: 0,
			status: STATUS.DRAFT,
			updatedBy: userId
		};

		await resolveOrThrow(() => updateSuratKeluar({ id, data: updateData, client: tx }), {
			id,
			dataName: 'Surat Keluar'
		});

		const latestSurat = await findLatestSuratKeluarByPenomoran({
			penomoranId: current.penomoranId,
			client: tx
		});

		await resolveOrThrow(
			() =>
				decrementPenomoranNomorUrut({
					id: current.penomoranId,
					tanggalTerakhir: latestSurat?.tanggal ?? null,
					client: tx
				}),
			{ id: current.penomoranId, dataName: 'Penomoran Surat Keluar' }
		);

		return resolveOrThrow(() => findSuratKeluarById({ id, client: tx }), {
			id,
			dataName: 'Surat Keluar'
		});
	});
};

const formatNomorSuratAgenda = (params: {
	noTemplate: string | null;
	penomoranTemplate: string | null;
	noUrut: number;
}): string => {
	const template = params.noTemplate || params.penomoranTemplate;
	if (!template || template.trim().length === 0) {
		return String(params.noUrut);
	}
	return template.replaceAll(WC_NO, String(params.noUrut));
};

export const getSuratKeluarAgenda = async (
	options: SuratKeluarAgendaQuery
): Promise<{ items: SuratKeluarAgendaItem[] }> => {
	const rows = await findManySuratKeluarAgenda({ options });

	const items: SuratKeluarAgendaItem[] = rows.map((row, idx) => ({
		nomorUrut: row.noUrut,
		nomorBerkas: idx + 1,
		alamatPenerima: row.tujuan,
		tanggal: row.tanggal,
		perihal: row.perihal,
		nomorPetunjuk: row.keterangan ?? null,
		nomor: formatNomorSuratAgenda({
			noTemplate: row.noTemplate,
			penomoranTemplate: row.penomoranTemplate,
			noUrut: row.noUrut
		}),
		id: row.id,
		noUrut: row.noUrut,
		penomoranId: row.penomoranId,
		namaPenomoran: row.namaPenomoran,
		namaJenisNaskah: row.namaJenisNaskah
	}));

	return { items };
};
