import { STATUS, STATUS_LABEL } from '@core/constants/status';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type { SatuanInsert } from './satuan.model';
import {
	type CountSatuanOptions,
	countSatuan,
	deleteSatuan,
	type FindManySatuanOptions,
	findManySatuan,
	findSatuanById,
	insertSatuan,
	updateSatuan
} from './satuan.repository';

export type GetSatuanListOptions = FindManySatuanOptions & { page?: number };

export const getSatuanList = async (options: GetSatuanListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManySatuan({ options: { ...findOptions, limit, offset } }),
		countSatuan({ options: { ...findOptions } })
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

export const getSatuanCount = async (options: CountSatuanOptions) => {
	const result = await countSatuan({ options });
	return { count: result };
};

export const getSatuanById = async (id: string) => {
	return resolveOrThrow(() => findSatuanById({ id }), { id, dataName: 'Satuan Perencanaan' });
};

export const createSatuan = async (
	data: Omit<SatuanInsert, 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'>,
	session: SessionUser
) => {
	const insertData: SatuanInsert = {
		...data,
		status: STATUS.DRAFT,
		createdBy: session.userId,
		updatedBy: session.userId
	};

	return insertSatuan({ data: insertData });
};

export const modifySatuan = async (id: string, data: Partial<SatuanInsert>, userId: string) => {
	const updateData: Partial<SatuanInsert> = { ...data, updatedBy: userId };
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	const result = await updateSatuan({
		id,
		data: updateData,
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.ACTIVE } }
	});

	if (result) return result;

	return validateOrThrow(() => findSatuanById({ id }), {
		id,
		dataName: 'Satuan Perencanaan',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat diubah lagi`
	});
};

export const removeSatuan = async (id: string) => {
	const result = await deleteSatuan({ id, query: { lt: { status: STATUS.ACTIVE } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findSatuanById({ id }), {
		id,
		dataName: 'Satuan Perencanaan',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};
