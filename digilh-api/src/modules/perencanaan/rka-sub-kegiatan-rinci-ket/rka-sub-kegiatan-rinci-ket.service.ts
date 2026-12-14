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

import type { RkaSubGiatRinciKetInsert } from './rka-sub-kegiatan-rinci-ket.model';
import {
	countRkaSubGiatRinciKet,
	deleteRkaSubGiatRinciKet,
	findManyRkaSubGiatRinciKet,
	findRkaKeteranganSubGiatJadwalStatus,
	findRkaSubGiatRinciKetById,
	insertRkaSubGiatRinciKet,
	updateRkaSubGiatRinciKet
} from './rka-sub-kegiatan-rinci-ket.repository';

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

export interface GetRkaSubGiatRinciKetListOptions {
	rkaSubGiatAktifId: string;
	search?: string;
	sort?: string | string[];
	limit?: number;
	page?: number;
}

export const getRkaSubGiatRinciKetList = async (options: GetRkaSubGiatRinciKetListOptions) => {
	const { page, limit, ...findOptions } = options;

	if (limit !== undefined) {
		const pageNum = page ? Number(page) : 1;
		const offset = (pageNum - 1) * limit;

		const [data, total] = await Promise.all([
			findManyRkaSubGiatRinciKet({ options: { ...findOptions, limit, offset } }),
			countRkaSubGiatRinciKet({ options: { ...findOptions } })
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

	const data = await findManyRkaSubGiatRinciKet({ options: { ...findOptions } });
	return { items: data };
};

export const getRkaSubGiatRinciKetById = async (id: string) => {
	return resolveOrThrow(() => findRkaSubGiatRinciKetById({ id }), {
		id,
		dataName: 'Keterangan Rincian RKA Sub Kegiatan'
	});
};

export const createRkaSubGiatRinciKet = async (
	data: Omit<
		RkaSubGiatRinciKetInsert,
		'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt' | 'rkaSubGiatAktifId'
	> & { rkaSubGiatId: string },
	session: SessionUser
) => {
	return db.transaction(async (tx) => {
		const { rkaSubGiatId, ...rest } = data;
		const subGiatCheck = await ensureSubGiatNotLocked(
			{ id: rkaSubGiatId, client: tx },
			'ditambahkan'
		);
		const insertData: RkaSubGiatRinciKetInsert = {
			...rest,
			rkaSubGiatAktifId: subGiatCheck.rkaSubGiatAktifId,
			createdBy: session.userId,
			updatedBy: session.userId
		};
		return await insertRkaSubGiatRinciKet({ data: insertData, client: tx });
	});
};

const ensureRkaSubGiatRinciKetNotLocked = async (
	id: string,
	client: typeof db | DbTransaction,
	action: 'modify' | 'remove'
) => {
	const actionWord = action === 'modify' ? 'diubah' : 'dihapus';
	return resolveOrThrow(() => findRkaKeteranganSubGiatJadwalStatus({ id, client }), {
		dataName: 'Keterangan Rincian RKA Sub Kegiatan',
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

export const modifyRkaSubGiatRinciKet = async (
	id: string,
	data: Partial<Omit<RkaSubGiatRinciKetInsert, 'createdBy' | 'createdAt'>>,
	session: SessionUser
) => {
	const updateData = { ...data, updatedBy: session.userId };
	return db.transaction(async (tx) => {
		const res = await updateRkaSubGiatRinciKet({
			id,
			data: updateData,
			query: { isOpen: true },
			client: tx
		});
		if (res) return res;
		return ensureRkaSubGiatRinciKetNotLocked(id, tx, 'modify');
	});
};

export const removeRkaSubGiatRinciKet = async (id: string) => {
	return db.transaction(async (tx) => {
		const res = await deleteRkaSubGiatRinciKet({ id, query: { isOpen: true }, client: tx });
		if (res) return { deleted: true };
		return ensureRkaSubGiatRinciKetNotLocked(id, tx, 'remove');
	});
};
