import { STATUS, STATUS_LABEL } from '@core/constants/status';
import db from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type { KopSuratInput, KopSuratInsert, KopSuratUpdateInput } from './kop-surat.model';
import {
	type CountKopSuratOptions,
	countKopSurat,
	deleteKopSurat,
	type FindManyKopSuratOptions,
	findDefaultKopSurat,
	findKopSuratById,
	findManyKopSurat,
	insertKopSurat,
	unsetKopSuratDefault,
	updateKopSurat
} from './kop-surat.repository';

export type GetKopSuratListOptions = FindManyKopSuratOptions & { page?: number };

export const getKopSuratList = async (options: GetKopSuratListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [items, total] = await Promise.all([
		findManyKopSurat({ options: { ...findOptions, limit, offset } }),
		countKopSurat({ options: { ...findOptions } })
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

export const getKopSuratCount = async (options: CountKopSuratOptions) => {
	const result = await countKopSurat({ options });
	return { count: result };
};

export const getKopSuratById = async (id: string) => {
	return resolveOrThrow(() => findKopSuratById({ id }), { id, dataName: 'Kop Surat' });
};

export const getDefaultKopSurat = async (skpdId?: string) => {
	if (skpdId) {
		return resolveOrThrow(() => findDefaultKopSurat({ skpdId }), { dataName: 'Kop Surat' });
	}
	return resolveOrThrow(() => findDefaultKopSurat(), { dataName: 'Kop Surat' });
};

export const createKopSurat = async (data: KopSuratInput, session: SessionUser) => {
	const insertData: KopSuratInsert = {
		...data,
		status: STATUS.DRAFT,
		isDefault: 0,
		createdBy: session.userId,
		updatedBy: session.userId
	};

	return insertKopSurat({ data: insertData });
};

export const modifyKopSurat = async (
	id: string,
	data: KopSuratUpdateInput,
	session: SessionUser
) => {
	const updateData: Partial<KopSuratInsert> = { ...data, updatedBy: session.userId };
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;
	const isDefaultFlag = 'isDefault' in data;

	return db.transaction(async (tx) => {
		if (isDefaultFlag && data.isDefault === 1) {
			await unsetKopSuratDefault({
				client: tx,
				skpdId: data.skpdId ?? null,
				updatedBy: session.userId
			});
		}

		const result = await updateKopSurat({
			id,
			data: {
				...updateData,
				...(isDefaultFlag
					? {
							isDefault: data.isDefault,
							status: data.isDefault === 1 ? STATUS.ACTIVE : updateData.status
						}
					: {})
			},
			client: tx,
			query: isStatusUpdate
				? undefined
				: { lt: { status: isDefaultFlag ? STATUS.FINALIZED : STATUS.ACTIVE } }
		});

		if (result) return result;

		return validateOrThrow(() => findKopSuratById({ id, client: tx }), {
			id,
			dataName: 'Kop Surat',
			shouldLock: (check) =>
				isDefaultFlag ? check.status >= STATUS.FINALIZED : check.status >= STATUS.ACTIVE,
			lockedMessage: (check) =>
				`Data dengan status ${STATUS_LABEL[check.status] || check.status} tidak dapat diubah.`
		});
	});
};

export const removeKopSurat = async (id: string, _session: SessionUser) => {
	const result = await deleteKopSurat({ id, query: { lt: { status: STATUS.ACTIVE } } });

	if (result) return { deleted: true };

	return validateOrThrow(() => findKopSuratById({ id }), {
		id,
		dataName: 'Kop Surat',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${STATUS_LABEL[check?.status ?? 0]} tidak dapat dihapus.`
	});
};
