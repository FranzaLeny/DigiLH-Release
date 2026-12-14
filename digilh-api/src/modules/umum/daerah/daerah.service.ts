import { STATUS, STATUS_LABEL } from '@core/constants/status';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type { DaerahInput, DaerahInsert, DaerahUpdateInput } from './daerah.model';
import {
	type CountDaerahOptions,
	countDaerah,
	deleteDaerah,
	type FindManyDaerahOptions,
	findDaerahById,
	findManyDaerah,
	insertDaerah,
	updateDaerah
} from './daerah.repository';

export type GetDaerahListOptions = FindManyDaerahOptions & { page?: number };

export const getDaerahList = async (options: GetDaerahListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [items, total] = await Promise.all([
		findManyDaerah({ options: { ...findOptions, limit, offset } }),
		countDaerah({
			options: {
				search: options.search,
				status: options.status,
				level: options.level,
				propId: options.propId,
				kabKotaId: options.kabKotaId,
				camatId: options.camatId
			}
		})
	]);

	const totalPages = Math.ceil(total / limit);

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

export const getDaerahCount = async (options: CountDaerahOptions) => {
	const result = await countDaerah({ options });
	return { count: result };
};

export const getDaerahById = async (id: string) => {
	return resolveOrThrow(() => findDaerahById({ id }), { id, dataName: 'Daerah' });
};

export const createDaerah = async (data: DaerahInput, userId: string) => {
	const insertData: DaerahInsert = {
		...data,
		status: STATUS.DRAFT,
		createdBy: userId,
		updatedBy: userId
	};
	return insertDaerah({ data: insertData });
};

export const modifyDaerah = async (id: string, data: DaerahUpdateInput, userId?: string) => {
	const updateData: Partial<DaerahInsert> = { ...data, ...(userId ? { updatedBy: userId } : {}) };
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	const result = await updateDaerah({
		id,
		data: updateData,
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.ACTIVE } }
	});

	if (result) return result;

	return validateOrThrow(() => findDaerahById({ id }), {
		id,
		dataName: 'Daerah',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat diubah lagi`
	});
};

export const removeDaerah = async (id: string) => {
	const result = await deleteDaerah({ id, query: { lt: { status: STATUS.ACTIVE } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findDaerahById({ id }), {
		id,
		dataName: 'Daerah',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};
