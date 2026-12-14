import { STATUS, STATUS_LABEL } from '@core/constants/status';
import { AppError, validateOrThrow } from '@core/utils/error';

import type {
	LayananPublikCreateInput,
	LayananPublikInsert,
	LayananPublikQueryFilter,
	LayananPublikRow,
	LayananPublikUpdateInput
} from './layanan-publik.model';
import {
	countLayananPublik,
	deleteLayananPublik,
	findLayananPublikById,
	findManyLayananPublik,
	insertLayananPublik,
	updateLayananPublik
} from './layanan-publik.repository';

export const getLayananPublikList = async (options?: LayananPublikQueryFilter) => {
	const limit = options?.limit ?? 10;
	const page = options?.page ?? 1;

	const [items, total] = await Promise.all([
		findManyLayananPublik({ options }),
		countLayananPublik({ options })
	]);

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

export const getLayananPublikById = async (id: string): Promise<LayananPublikRow> => {
	const record = await findLayananPublikById({ id });
	if (!record) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'DATA_NOT_FOUND',
			message: 'Data layanan publik tidak ditemukan.'
		});
	}
	return record;
};

export const createLayananPublik = async (params: {
	data: LayananPublikCreateInput;
	userId?: string;
}): Promise<LayananPublikRow> => {
	return await insertLayananPublik({
		data: { ...params.data, createdBy: params.userId, updatedBy: params.userId, status: STATUS.DRAFT }
	});
};

export const modifyLayananPublik = async (params: {
	id: string;
	data: LayananPublikUpdateInput;
	userId?: string;
}) => {
	const { id, data, userId } = params;
	const updateData: Partial<LayananPublikInsert> = { ...data, updatedBy: userId };
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	const result = await updateLayananPublik({
		id,
		data: updateData,
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.ACTIVE } }
	});

	if (result) return result;

	return validateOrThrow(() => getLayananPublikById(id), {
		id,
		dataName: 'Layanan Publik',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat diubah lagi`
	});
};

export const removeLayananPublik = async (id: string): Promise<{ deleted: true }> => {
	const result = await deleteLayananPublik({ id, query: { lt: { status: STATUS.ACTIVE } } });
	if (result) return { deleted: true };

	return validateOrThrow(() => getLayananPublikById(id), {
		id,
		dataName: 'Layanan Publik',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedErrorCode: 'LAYANAN_PUBLIK_LOCKED',
		lockedStatusCode: 422,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};
