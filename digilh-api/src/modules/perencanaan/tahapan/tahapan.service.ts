import { STATUS, STATUS_LABEL } from '@core/constants/status';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type { TahapanInsert } from './tahapan.model';
import {
	type CountTahapanOptions,
	countTahapan,
	deleteTahapan,
	type FindManyTahapanOptions,
	findManyTahapan,
	findTahapanById,
	insertTahapan,
	updateTahapan
} from './tahapan.repository';

export type GetTahapanListOptions = FindManyTahapanOptions & { page?: number };

export const getTahapanList = async (options: GetTahapanListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManyTahapan({ options: { ...findOptions, limit, offset } }),
		countTahapan({ options: { ...findOptions } })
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

export const getTahapanCount = async (options: CountTahapanOptions) => {
	const result = await countTahapan({ options });
	return { count: result };
};

export const getTahapanById = async (id: string) => {
	return resolveOrThrow(() => findTahapanById({ id }), { id, dataName: 'Tahapan Perencanaan' });
};

export const createTahapan = async (
	data: Omit<TahapanInsert, 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt' | 'status'>,
	session: SessionUser
) => {
	const insertData: TahapanInsert = {
		...data,
		status: 0,
		createdBy: session.userId,
		updatedBy: session.userId
	};

	return insertTahapan({ data: insertData });
};

export const modifyTahapan = async (id: string, data: Partial<TahapanInsert>, userId: string) => {
	const updateData: Partial<TahapanInsert> = { ...data, updatedBy: userId };
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	const result = await updateTahapan({
		id,
		data: updateData,
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.ACTIVE } }
	});

	if (result) return result;

	return validateOrThrow(() => findTahapanById({ id }), {
		id,
		dataName: 'Tahapan Perencanaan',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat diubah lagi`
	});
};

export const removeTahapan = async (id: string) => {
	const result = await deleteTahapan({ id, query: { lt: { status: STATUS.ACTIVE } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findTahapanById({ id }), {
		id,
		dataName: 'Tahapan Perencanaan',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};
