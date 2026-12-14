import { STATUS } from '@core/constants/status';
import db from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type { TapdAnggotaInsert, TapdInsert } from './tapd.model';
import {
	countTapd,
	countTapdAnggota,
	deleteTapd,
	deleteTapdAnggotaByTapdId,
	findManyTapd,
	findManyTapdAnggota,
	findTapdById,
	insertTapd,
	insertTapdAnggota,
	updateRkaSkpdTapd,
	updateTapd
} from './tapd.repository';

export const getTapdAnggotaList = async (options: {
	tapdId?: string;
	search?: string;
	page?: number;
	limit?: number;
}) => {
	const { page = 1, limit = 10, tapdId, search } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManyTapdAnggota({ tapdId, search, limit, offset }),
		countTapdAnggota({ tapdId, search })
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

export const getTapdList = async (options: {
	tahun?: number;
	search?: string;
	page?: number;
	limit?: number;
}) => {
	const { page = 1, limit = 10, tahun, search } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManyTapd({ tahun, search, limit, offset }),
		countTapd({ tahun, search })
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

export const getTapdById = async (id: string) => {
	return resolveOrThrow(() => findTapdById({ id }), { id, dataName: 'TAPD' });
};

export const createTapd = async (
	payload: {
		nama: string;
		tahun?: number;
		anggota: { nip: string; nama: string; jabatan: string }[];
	},
	session: SessionUser
) => {
	return await db.transaction(async (tx) => {
		const tapdInsertData: TapdInsert = {
			nama: payload.nama,
			tahun: payload.tahun,
			status: STATUS.DRAFT,
			isDefault: 0,
			createdBy: session.userId,
			updatedBy: session.userId
		};

		const newTapd = await insertTapd({ data: tapdInsertData, client: tx });

		const anggotaData: TapdAnggotaInsert[] = payload.anggota.map((item) => ({
			tapdId: newTapd.id,
			nip: item.nip,
			nama: item.nama,
			jabatan: item.jabatan
		}));

		const newAnggota = await insertTapdAnggota({ data: anggotaData, client: tx });

		return { ...newTapd, anggota: newAnggota };
	});
};

export const modifyTapd = async (
	id: string,
	payload: {
		nama?: string;
		tahun?: number;
		anggota?: { nip: string; nama: string; jabatan: string }[];
		status?: number;
	},
	session: SessionUser
) => {
	const isStatusUpdate =
		Object.keys(payload).length > 0 && Object.keys(payload).every((key) => key === 'status');
	return await db.transaction(async (tx) => {
		const tapdUpdateData: Partial<TapdInsert> = { updatedBy: session.userId };
		if (isStatusUpdate) {
			tapdUpdateData.status = payload.status;
		} else {
			if (payload.nama !== undefined) tapdUpdateData.nama = payload.nama;
			if (payload.tahun !== undefined) tapdUpdateData.tahun = payload.tahun;
		}

		const updatedTapd = await updateTapd({
			id,
			data: tapdUpdateData,
			client: tx,
			query: { isDraft: !isStatusUpdate }
		});
		if (!updatedTapd) {
			return validateOrThrow(() => findTapdById({ id, client: tx }), {
				dataName: 'TAPD',
				shouldLock: (check) => check?.status !== STATUS.DRAFT,
				lockedStatusCode: 422,
				lockedErrorCode: () => 'TAPD_LOCKED',
				lockedMessage: () => 'Data tidak dapat diubah karena status TAPD bukan Draft.'
			});
		}

		let anggota: Awaited<ReturnType<typeof insertTapdAnggota>> | undefined;

		if (payload.anggota !== undefined) {
			await deleteTapdAnggotaByTapdId({ tapdId: id, client: tx });

			const anggotaData: TapdAnggotaInsert[] = payload.anggota.map((item) => ({
				tapdId: id,
				nip: item.nip,
				nama: item.nama,
				jabatan: item.jabatan
			}));

			anggota = await insertTapdAnggota({ data: anggotaData, client: tx });
		}

		return { ...updatedTapd, anggota };
	});
};

export const removeTapd = async (id: string) => {
	return await db.transaction(async (tx) => {
		await deleteTapdAnggotaByTapdId({ tapdId: id, client: tx });
		const result = await deleteTapd({ id, client: tx, query: { isDraft: true } });
		if (!result) {
			return validateOrThrow(() => findTapdById({ id, client: tx }), {
				dataName: 'TAPD',
				shouldLock: (check) => check?.status !== STATUS.DRAFT,
				lockedStatusCode: 422,
				lockedErrorCode: () => 'TAPD_LOCKED',
				lockedMessage: () => 'Data tidak dapat dihapus karena status TAPD bukan Draft.'
			});
		}
		return { deleted: true };
	});
};

export const assignTapdToRkaSkpd = async (
	payload: {
		tapdId: string;
		jadwalIds?: string | string[];
		skpdIds?: string | string[];
		rkaSkpdIds?: string | string[];
	},
	_session: SessionUser
) => {
	const { tapdId, jadwalIds, skpdIds, rkaSkpdIds } = payload;
	return await db.transaction(async (tx) => {
		await updateRkaSkpdTapd({ tapdId, jadwalIds, skpdIds, rkaSkpdIds, client: tx });

		return { success: true };
	});
};
