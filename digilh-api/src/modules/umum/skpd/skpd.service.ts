import { STATUS, STATUS_LABEL } from '@core/constants/status';
import db from '@core/lib/db';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type { SkpdInput, SkpdInsert, SkpdUpdateInput } from './skpd.model';
import {
	type CountSkpdOptions,
	countSkpd,
	deleteSkpd,
	type FindManySkpdOptions,
	findDefaultSkpd,
	findManySkpd,
	findSkpdById,
	findSkpdPrerequisites,
	insertSkpd,
	updateSkpd,
	updateSkpdResetDefault
} from './skpd.repository';

export type GetSkpdListOptions = FindManySkpdOptions & { page?: number };

export const getSkpdDefault = () => findDefaultSkpd();

export const getSkpdList = async (options: GetSkpdListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [skpds, total] = await Promise.all([
		findManySkpd({ options: { ...findOptions, limit, offset } }),
		countSkpd({ options: { ...findOptions } })
	]);

	const totalPages = Math.ceil(total / limit);

	return {
		items: skpds,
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

export const getSkpdCount = async (options: CountSkpdOptions) => {
	const result = await countSkpd({ options });
	return { count: result };
};

export const getSkpdById = async (id: string, include?: 'subSkpd'[]) => {
	return resolveOrThrow(() => findSkpdById({ id, relations: include }), { id, dataName: 'SKPD' });
};

export const getSkpdPrerequisites = async (id: string, tahun: number) => {
	return resolveOrThrow(() => findSkpdPrerequisites({ id, tahun }), { id, dataName: 'SKPD' });
};

export const createSkpd = async (data: SkpdInput, userId: string) => {
	const insertData: SkpdInsert = {
		...data,
		status: STATUS.DRAFT,
		isDefault: 0,
		createdBy: userId,
		updatedBy: userId
	};
	return insertSkpd({ data: insertData });
};

export const modifySkpd = async (id: string, data: SkpdUpdateInput, userId: string) => {
	const updateData: Partial<SkpdInsert> = { ...data, updatedBy: userId };
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;
	const isDefaultFlag = 'isDefault' in data;

	return db.transaction(async (tx) => {
		if (isDefaultFlag && data.isDefault === 1) {
			await updateSkpdResetDefault({ client: tx });
		}

		const result = await updateSkpd({
			id,
			data: {
				...updateData,
				isDefault: isDefaultFlag ? 1 : 0,
				status: isDefaultFlag ? STATUS.ACTIVE : updateData.status
			},
			client: tx,
			query: isStatusUpdate
				? undefined
				: { lt: { status: isDefaultFlag ? STATUS.FINALIZED : STATUS.ACTIVE } }
		});

		if (result) return result;

		return validateOrThrow(() => findSkpdById({ id, client: tx }), {
			id,
			dataName: 'SKPD',
			shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
			lockedMessage: (check) =>
				`Data dengan status ${STATUS_LABEL[check.status] || check.status} tidak dapat diubah.`
		});
	});
};

export const removeSkpd = async (id: string) => {
	const result = await deleteSkpd({ id, query: { lt: { status: STATUS.ACTIVE } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findSkpdById({ id }), {
		id,
		dataName: 'SKPD',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${STATUS_LABEL[check.status] || check.status} tidak dapat dihapus lagi`
	});
};
