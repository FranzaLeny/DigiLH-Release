import db from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow } from '@core/utils/error';

import type { AkunInput, AkunInsert, AkunUpdateInput } from './akun.model';
import {
	type CountAkunOptions,
	countAkun,
	deleteAkun,
	deleteMapAkunTahunByAkunId,
	type FindManyAkunOptions,
	findAkunById,
	findManyAkun,
	insertAkun,
	insertMapAkunTahun,
	updateAkun
} from './akun.repository';

export type GetAkunListOptions = FindManyAkunOptions & { page?: number };

export const getAkunList = async (options: GetAkunListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManyAkun({ options: { ...findOptions, limit, offset } }),
		countAkun({ options: { ...findOptions } })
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

export const getAkunCount = async (options: CountAkunOptions) => {
	const result = await countAkun({ options });
	return { count: result };
};

export const getAkunById = async (id: string) => {
	return resolveOrThrow(() => findAkunById({ id }), { id, dataName: 'Akun Perencanaan' });
};

export const createAkun = async (data: AkunInput, session: SessionUser) => {
	const { tahun, ...akunData } = data;
	const insertData: AkunInsert = {
		...akunData,
		createdBy: session.userId,
		updatedBy: session.userId
	};

	return db.transaction(async (tx) => {
		const result = await insertAkun({ data: insertData, client: tx });
		if (tahun && tahun.length > 0) {
			await insertMapAkunTahun({
				data: tahun.map((t) => ({ tahun: t, akunId: result.id })),
				client: tx
			});
		}
		return result;
	});
};

export const modifyAkun = async (id: string, data: AkunUpdateInput, session: SessionUser) => {
	const { tahun, ...akunData } = data;
	const updateData: Partial<AkunInsert> = { ...akunData, updatedBy: session.userId };

	return db.transaction(async (tx) => {
		const result = await resolveOrThrow(() => updateAkun({ id, data: updateData, client: tx }), {
			id,
			dataName: 'Akun Perencanaan'
		});

		if (tahun !== undefined) {
			await deleteMapAkunTahunByAkunId({ akunId: id, client: tx });
			if (tahun.length > 0) {
				await insertMapAkunTahun({ data: tahun.map((t) => ({ tahun: t, akunId: id })), client: tx });
			}
		}
		return result;
	});
};

export const removeAkun = async (id: string) => {
	return db.transaction(async (tx) => {
		await deleteMapAkunTahunByAkunId({ akunId: id, client: tx });
		return resolveOrThrow(() => deleteAkun({ id, client: tx }), {
			id,
			dataName: 'Akun Perencanaan',
			transform: () => ({ deleted: true })
		});
	});
};
