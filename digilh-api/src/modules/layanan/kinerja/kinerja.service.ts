import { STATUS, STATUS_LABEL } from '@core/constants/status';
import { AppError, validateOrThrow } from '@core/utils/error';

import type {
	KinerjaCreateInput,
	KinerjaQueryFilter,
	KinerjaRow,
	KinerjaUpdateInput
} from './kinerja.model';
import {
	countKinerja,
	deleteKinerja,
	findKinerjaById,
	findKinerjaByKode,
	findManyKinerja,
	insertKinerja,
	updateKinerja
} from './kinerja.repository';

export const getKinerjaList = async (filter?: KinerjaQueryFilter) => {
	const limit = filter?.limit ?? 10;
	const page = filter?.page ?? 1;

	const [items, total] = await Promise.all([findManyKinerja({ filter }), countKinerja({ filter })]);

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

export const getKinerjaById = async (id: string): Promise<KinerjaRow> => {
	const item = await findKinerjaById({ id });
	if (!item) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'DATA_NOT_FOUND',
			message: 'Indikator kinerja tidak ditemukan.'
		});
	}
	return item;
};

export const createKinerja = async (params: {
	data: KinerjaCreateInput;
	userId?: string;
}): Promise<KinerjaRow> => {
	const existing = await findKinerjaByKode({ kode: params.data.kode });
	if (existing) {
		throw new AppError({
			statusCode: 400,
			errorCode: 'DUPLICATE_KODE',
			message: 'Kode indikator kinerja sudah digunakan.'
		});
	}

	return await insertKinerja({
		data: {
			kode: params.data.kode,
			judul: params.data.judul,
			deskripsi: params.data.deskripsi,
			nilai: params.data.nilai,
			nilaiNumerik: params.data.nilaiNumerik,
			satuan: params.data.satuan,
			statusLabel: params.data.statusLabel,
			statusColor: params.data.statusColor ?? 'emerald',
			targetNilai: params.data.targetNilai,
			periode: params.data.periode,
			sumberData: params.data.sumberData,
			urutan: params.data.urutan ?? 0,
			status: STATUS.DRAFT,
			createdBy: params.userId,
			updatedBy: params.userId
		}
	});
};

export const modifyKinerja = async (params: {
	id: string;
	data: KinerjaUpdateInput;
	userId?: string;
}): Promise<KinerjaRow> => {
	const { id, data, userId } = params;
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	if (data.kode) {
		const existing = await findKinerjaByKode({ kode: data.kode });
		if (existing && existing.id !== id) {
			throw new AppError({
				statusCode: 400,
				errorCode: 'DUPLICATE_KODE',
				message: 'Kode indikator kinerja sudah digunakan.'
			});
		}
	}

	const updateData: Partial<KinerjaRow> = { ...data, updatedBy: userId };

	const result = await updateKinerja({
		id,
		data: updateData,
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.ACTIVE } }
	});

	if (result) return result;

	return validateOrThrow(() => getKinerjaById(id), {
		id,
		dataName: 'Indikator Kinerja',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat diubah lagi`
	});
};

export const removeKinerja = async (id: string): Promise<{ deleted: true }> => {
	const result = await deleteKinerja({ id, query: { lt: { status: STATUS.ACTIVE } } });
	if (result) return { deleted: true };

	return validateOrThrow(() => getKinerjaById(id), {
		id,
		dataName: 'Indikator Kinerja',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedErrorCode: 'KINERJA_LOCKED',
		lockedStatusCode: 422,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};
