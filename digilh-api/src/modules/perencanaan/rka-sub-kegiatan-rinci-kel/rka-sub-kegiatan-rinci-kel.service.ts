import { STATUS } from '@core/constants/status';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow } from '@core/utils/error';
import {
	getRkaLockErrorCode,
	getRkaLockErrorMessage
} from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.helper';
import {
	type FindRkaSubGiatJadwalStatusParams,
	findRkaSubGiatJadwalStatus
} from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.repository';
import db, { type DbTransaction } from '@/core/lib/db';

import type { RkaSubGiatRinciKelompokInsert } from './rka-sub-kegiatan-rinci-kel.model';
import {
	countRkaSubGiatRinciKelompok,
	deleteRkaSubGiatRinciKelompok,
	findManyRkaSubGiatRinciKelompok,
	findRkaKelompokSubGiatJadwalStatus,
	findRkaSubGiatRinciKelompokById,
	insertRkaSubGiatRinciKelompok,
	updateRkaSubGiatRinciKelompok
} from './rka-sub-kegiatan-rinci-kel.repository';

const ensureSubGiatNotLocked = async (
	params: FindRkaSubGiatJadwalStatusParams,
	actionWord = 'diubah'
) => {
	return resolveOrThrow(() => findRkaSubGiatJadwalStatus(params), {
		dataName: 'RKA Sub Kegiatan',
		shouldError: (check) =>
			check.statusJadwal !== STATUS.ACTIVE ||
			check.kunciBl === 1 ||
			check.kunciBlRinci === 1 ||
			check.waktuSelesai < new Date(),
		errorStatusCode: 422,
		errorCode: (check) => getRkaLockErrorCode(check),
		errorMessage: (check) => getRkaLockErrorMessage(check, actionWord)
	});
};

export interface GetRkaSubGiatRinciKelompokListOptions {
	rkaSubGiatAktifId: string;
	search?: string;
	sort?: string | string[];
	limit?: number;
	page?: number;
}

export const getRkaSubGiatRinciKelompokList = async (
	options: GetRkaSubGiatRinciKelompokListOptions
) => {
	const { page, limit, ...findOptions } = options;

	if (limit !== undefined) {
		const pageNum = page ? Number(page) : 1;
		const offset = (pageNum - 1) * limit;

		const [data, total] = await Promise.all([
			findManyRkaSubGiatRinciKelompok({ options: { ...findOptions, limit, offset } }),
			countRkaSubGiatRinciKelompok({ options: { ...findOptions } })
		]);

		const totalPages = Math.ceil(total / limit);

		return {
			items: data,
			meta: {
				total,
				totalPages,
				currentPage: pageNum,
				nextPage: pageNum < totalPages ? pageNum + 1 : null,
				prevPage: pageNum > 1 ? pageNum - 1 : null,
				limit
			}
		};
	}

	const data = await findManyRkaSubGiatRinciKelompok({ options: { ...findOptions } });
	return { items: data };
};

export const getRkaSubGiatRinciKelompokById = async (id: string) => {
	return resolveOrThrow(() => findRkaSubGiatRinciKelompokById({ id }), {
		id,
		dataName: 'Kelompok Rincian RKA Sub Kegiatan'
	});
};

export const createRkaSubGiatRinciKelompok = async (
	data: Omit<
		RkaSubGiatRinciKelompokInsert,
		'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt' | 'rkaSubGiatAktifId'
	> & { rkaSubGiatId: string },
	session: SessionUser
) => {
	return await db.transaction(async (tx) => {
		const { rkaSubGiatId, ...rest } = data;
		const subGiatCheck = await ensureSubGiatNotLocked(
			{ id: rkaSubGiatId, client: tx },
			'ditambahkan'
		);
		const insertData: RkaSubGiatRinciKelompokInsert = {
			...rest,
			rkaSubGiatAktifId: subGiatCheck.rkaSubGiatAktifId,
			createdBy: session.userId,
			updatedBy: session.userId
		};
		return await insertRkaSubGiatRinciKelompok({ data: insertData, client: tx });
	});
};

const ensureRkaSubGiatRinciKelompokNotLocked = async (
	id: string,
	client: typeof db | DbTransaction,
	action: 'modify' | 'remove'
) => {
	const actionWord = action === 'modify' ? 'diubah' : 'dihapus';
	return resolveOrThrow(() => findRkaKelompokSubGiatJadwalStatus({ id, client }), {
		dataName: 'Kelompok Rincian Sub Kegiatan',
		id,
		shouldError: (check) =>
			check.statusJadwal !== STATUS.ACTIVE ||
			check.kunciBl === 1 ||
			check.kunciBlRinci === 1 ||
			(check.waktuSelesai !== null && check.waktuSelesai < new Date()),
		errorStatusCode: 422,
		errorCode: (check) => getRkaLockErrorCode(check),
		errorMessage: (check) => getRkaLockErrorMessage(check, actionWord)
	});
};

export const modifyRkaSubGiatRinciKelompok = async (
	id: string,
	data: Partial<Omit<RkaSubGiatRinciKelompokInsert, 'createdBy' | 'createdAt'>>,
	session: SessionUser
) => {
	const updateData = { ...data, updatedBy: session.userId };
	return await db.transaction(async (tx) => {
		const res = await updateRkaSubGiatRinciKelompok({
			id,
			data: updateData,
			query: { isOpen: true },
			client: tx
		});
		if (res) {
			return res;
		}
		return ensureRkaSubGiatRinciKelompokNotLocked(id, tx, 'modify');
	});
};

export const removeRkaSubGiatRinciKelompok = async (id: string) => {
	return await db.transaction(async (tx) => {
		const res = await deleteRkaSubGiatRinciKelompok({ id, query: { isOpen: true }, client: tx });

		if (res) return { deleted: true };
		return ensureRkaSubGiatRinciKelompokNotLocked(id, tx, 'remove');
	});
};
