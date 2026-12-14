import { STATUS, STATUS_LABEL } from '@core/constants/status';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type {
	PangkatGolonganInput,
	PangkatGolonganInsert,
	PangkatGolonganUpdateInput
} from './pangkat-golongan.model';
import {
	type CountPangkatGolonganOptions,
	countPangkatGolongan,
	deletePangkatGolongan,
	type FindManyPangkatGolonganOptions,
	findManyPangkatGolongan,
	findPangkatGolonganByKode,
	insertPangkatGolongan,
	updatePangkatGolongan
} from './pangkat-golongan.repository';

export type GetPangkatGolonganListOptions = FindManyPangkatGolonganOptions & { page?: number };

export const getPangkatGolonganList = async (options: GetPangkatGolonganListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [items, total] = await Promise.all([
		findManyPangkatGolongan({ options: { ...findOptions, limit, offset } }),
		countPangkatGolongan({ options: { search: options.search, status: options.status } })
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

export const getPangkatGolonganCount = async (options: CountPangkatGolonganOptions) => {
	const result = await countPangkatGolongan({ options });
	return { count: result };
};

export const getPangkatGolonganByKode = async (kode: string) => {
	return resolveOrThrow(() => findPangkatGolonganByKode({ kode }), {
		kode,
		dataName: 'Pangkat dan Golongan'
	});
};

export const createPangkatGolongan = async (data: PangkatGolonganInput, userId: string) => {
	const insertData: PangkatGolonganInsert = {
		...data,
		status: STATUS.DRAFT,
		createdBy: userId,
		updatedBy: userId
	};
	return insertPangkatGolongan({ data: insertData });
};

export const modifyPangkatGolongan = async (
	kode: string,
	data: PangkatGolonganUpdateInput,
	userId?: string
) => {
	const updateData: Partial<PangkatGolonganInsert> = {
		...data,
		...(userId ? { updatedBy: userId } : {})
	};
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	const result = await updatePangkatGolongan({
		kode,
		data: updateData,
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.ACTIVE } }
	});

	if (result) return result;

	return validateOrThrow(() => findPangkatGolonganByKode({ kode }), {
		kode,
		dataName: 'Pangkat dan Golongan',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat diubah lagi`
	});
};

export const removePangkatGolongan = async (kode: string) => {
	const result = await deletePangkatGolongan({ kode, query: { lt: { status: STATUS.ACTIVE } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findPangkatGolonganByKode({ kode }), {
		kode,
		dataName: 'Pangkat dan Golongan',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};
