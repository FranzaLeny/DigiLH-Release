import { STATUS, STATUS_LABEL } from '@core/constants/status';
import db from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type {
	StandarHargaInput,
	StandarHargaInsert,
	StandarHargaUpdateInput
} from './standar-harga.model';
import {
	type CountStandarHargaOptions,
	countStandarHarga,
	deleteMapStandarHargaAkunByStandarHargaId,
	deleteStandarHarga,
	type FindManyStandarHargaOptions,
	findManyStandarHarga,
	findStandarHargaById,
	insertMapStandarHargaAkun,
	insertStandarHarga,
	updateStandarHarga
} from './standar-harga.repository';

export type GetStandarHargaListOptions = FindManyStandarHargaOptions & { page?: number };

export const getStandarHargaList = async (options: GetStandarHargaListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManyStandarHarga({ options: { ...findOptions, limit, offset } }),
		countStandarHarga({ options: { ...findOptions } })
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

export const getStandarHargaCount = async (options: CountStandarHargaOptions) => {
	const result = await countStandarHarga({ options });
	return { count: result };
};

export const getStandarHargaById = async (id: string) => {
	return resolveOrThrow(() => findStandarHargaById({ id }), {
		id,
		dataName: 'Standar Harga Perencanaan'
	});
};

export const createStandarHarga = async (data: StandarHargaInput, session: SessionUser) => {
	const { akunId, ...standarHargaData } = data;
	const insertData: StandarHargaInsert = {
		...standarHargaData,
		status: STATUS.DRAFT,
		createdBy: session.userId,
		updatedBy: session.userId
	};

	return db.transaction(async (tx) => {
		const result = await insertStandarHarga({ data: insertData, client: tx });
		if (akunId && akunId.length > 0) {
			await insertMapStandarHargaAkun({
				data: akunId.map((aId) => ({ standarHargaId: result.id, akunId: aId })),
				client: tx
			});
		}
		return findStandarHargaById({ id: result.id, client: tx });
	});
};

export const modifyStandarHarga = async (
	id: string,
	data: StandarHargaUpdateInput,
	session: SessionUser
) => {
	const { akunId, ...standarHargaData } = data;
	const updateData: Partial<StandarHargaInsert> = { ...standarHargaData, updatedBy: session.userId };
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	return db.transaction(async (tx) => {
		const result = await updateStandarHarga({
			id,
			data: updateData,
			client: tx,
			query: isStatusUpdate ? undefined : { lt: { status: STATUS.ACTIVE } }
		});

		if (!result) {
			return validateOrThrow(() => findStandarHargaById({ id, client: tx }), {
				id,
				dataName: 'Standar Harga Perencanaan',
				shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
				lockedMessage: (check) =>
					`Data dengan status ${
						STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
					} tidak dapat diubah lagi`
			});
		}

		if (akunId !== undefined) {
			await deleteMapStandarHargaAkunByStandarHargaId({ standarHargaId: id, client: tx });
			if (akunId && akunId.length > 0) {
				await insertMapStandarHargaAkun({
					data: akunId.map((aId) => ({ standarHargaId: id, akunId: aId })),
					client: tx
				});
			}
		}

		return findStandarHargaById({ id, client: tx });
	});
};

export const removeStandarHarga = async (id: string) => {
	return db.transaction(async (tx) => {
		const result = await deleteStandarHarga({
			id,
			client: tx,
			query: { lt: { status: STATUS.ACTIVE } }
		});

		if (!result) {
			return validateOrThrow(() => findStandarHargaById({ id, client: tx }), {
				id,
				dataName: 'Standar Harga Perencanaan',
				shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
				lockedMessage: (check) =>
					`Data dengan status ${
						STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
					} tidak dapat dihapus lagi`
			});
		}

		await deleteMapStandarHargaAkunByStandarHargaId({ standarHargaId: id, client: tx });
		return { deleted: true };
	});
};
