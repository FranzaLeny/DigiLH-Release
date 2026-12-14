import { STATUS, STATUS_LABEL } from '@core/constants/status';
import db from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type { SumberDanaInput, SumberDanaInsert, SumberDanaUpdateInput } from './sumber-dana.model';
import {
	type CountSumberDanaOptions,
	countSumberDana,
	deleteMapSumberDanaTahunBySumberDanaId,
	deleteSumberDana,
	type FindManySumberDanaOptions,
	findManySumberDana,
	findSumberDanaById,
	insertMapSumberDanaTahun,
	insertSumberDana,
	updateSumberDana
} from './sumber-dana.repository';

export type GetSumberDanaListOptions = FindManySumberDanaOptions & { page?: number };

export const getSumberDanaList = async (options: GetSumberDanaListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManySumberDana({ options: { ...findOptions, limit, offset } }),
		countSumberDana({ options: { ...findOptions } })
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

export const getSumberDanaCount = async (options: CountSumberDanaOptions) => {
	const result = await countSumberDana({ options });
	return { count: result };
};

export const getSumberDanaById = async (id: string) => {
	return resolveOrThrow(() => findSumberDanaById({ id }), {
		id,
		dataName: 'Sumber Dana Perencanaan'
	});
};

export const createSumberDana = async (data: SumberDanaInput, session: SessionUser) => {
	const { tahun, ...sumberDanaData } = data;
	const insertData: SumberDanaInsert = {
		...sumberDanaData,
		status: STATUS.DRAFT,
		createdBy: session.userId,
		updatedBy: session.userId
	};

	return db.transaction(async (tx) => {
		const result = await insertSumberDana({ data: insertData, client: tx });
		if (tahun && tahun.length > 0) {
			await insertMapSumberDanaTahun({
				data: tahun.map((t) => ({ sumberDanaId: result.id, tahun: t })),
				client: tx
			});
		}
		return findSumberDanaById({ id: result.id, client: tx });
	});
};

export const modifySumberDana = async (
	id: string,
	data: SumberDanaUpdateInput,
	session: SessionUser
) => {
	const { tahun, ...sumberDanaData } = data;
	const updateData: Partial<SumberDanaInsert> = { ...sumberDanaData, updatedBy: session.userId };
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	return db.transaction(async (tx) => {
		const result = await updateSumberDana({
			id,
			data: updateData,
			client: tx,
			query: isStatusUpdate ? undefined : { lt: { status: STATUS.ACTIVE } }
		});

		if (!result) {
			return validateOrThrow(() => findSumberDanaById({ id, client: tx }), {
				id,
				dataName: 'Sumber Dana Perencanaan',
				shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
				lockedMessage: (check) =>
					`Data dengan status ${
						STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
					} tidak dapat diubah lagi`
			});
		}

		if (tahun !== undefined) {
			await deleteMapSumberDanaTahunBySumberDanaId({ sumberDanaId: id, client: tx });
			if (tahun && tahun.length > 0) {
				await insertMapSumberDanaTahun({
					data: tahun.map((t) => ({ sumberDanaId: id, tahun: t })),
					client: tx
				});
			}
		}

		return findSumberDanaById({ id, client: tx });
	});
};

export const removeSumberDana = async (id: string) => {
	return db.transaction(async (tx) => {
		const result = await deleteSumberDana({
			id,
			client: tx,
			query: { lt: { status: STATUS.ACTIVE } }
		});

		if (!result) {
			return validateOrThrow(() => findSumberDanaById({ id, client: tx }), {
				id,
				dataName: 'Sumber Dana Perencanaan',
				shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
				lockedMessage: (check) =>
					`Data dengan status ${
						STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
					} tidak dapat dihapus lagi`
			});
		}

		await deleteMapSumberDanaTahunBySumberDanaId({ sumberDanaId: id, client: tx });
		return { deleted: true };
	});
};
