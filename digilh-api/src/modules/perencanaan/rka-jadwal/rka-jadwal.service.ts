import { STATUS, STATUS_LABEL } from '@core/constants/status';
import db from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';
import { updateRkaSubGiatByJadwalId } from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.repository';

import type { RkaJadwalInsert } from './rka-jadwal.model';
import {
	type CountRkaJadwalOptions,
	countRkaJadwal,
	deleteRkaJadwal,
	type FindManyRkaJadwalOptions,
	findFirstRkaJadwal,
	findManyRkaJadwal,
	findRkaJadwalById,
	findRkaJadwalStatusById,
	insertRkaJadwal,
	updateRkaJadwal
} from './rka-jadwal.repository';

export type GetRkaJadwalListOptions = FindManyRkaJadwalOptions & { page?: number };

export const getRkaJadwalList = async (options: GetRkaJadwalListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManyRkaJadwal({ options: { ...findOptions, limit, offset } }),
		countRkaJadwal({ options: { ...findOptions } })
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

export const getRkaJadwalCount = async (options: CountRkaJadwalOptions) => {
	const result = await countRkaJadwal({ options });
	return { count: result };
};

export const getRkaJadwalById = async (id: string) => {
	return resolveOrThrow(() => findRkaJadwalById({ id }), { id, dataName: 'Jadwal RKA' });
};

export const createRkaJadwal = async (
	data: Omit<RkaJadwalInsert, 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'>,
	session: SessionUser
) => {
	const insertData: RkaJadwalInsert = {
		...data,
		isSipd: 0,
		waktuMulai: new Date(data.waktuMulai),
		waktuSelesai: new Date(data.waktuSelesai),
		createdBy: session.userId,
		updatedBy: session.userId,
		status: STATUS.DRAFT
	} as RkaJadwalInsert;

	return insertRkaJadwal({ data: insertData });
};

export const modifyRkaJadwal = async (
	id: string,
	data: Partial<RkaJadwalInsert>,
	session: SessionUser
) => {
	const updateData: Partial<RkaJadwalInsert> = { ...data, updatedBy: session.userId };

	if (data.status !== undefined) {
		return await db.transaction(async (tx) => {
			const result = await resolveOrThrow(
				() => updateRkaJadwal({ id, data: updateData, client: tx }),
				{ id, dataName: 'Jadwal RKA' }
			);

			if (data.status === STATUS.LOCKED) {
				await updateRkaSubGiatByJadwalId({
					jadwalId: id,
					data: { kunciBl: 1, kunciBlRinci: 1, updatedBy: session.userId },
					client: tx
				});
			}

			return result;
		});
	}

	if (data.waktuMulai) updateData.waktuMulai = new Date(data.waktuMulai as unknown as string);
	if (data.waktuSelesai) updateData.waktuSelesai = new Date(data.waktuSelesai as unknown as string);
	const isOnlyWaktuUpdate = Object.keys(data).length === 1 && !!data.waktuSelesai;

	const result = await updateRkaJadwal({
		id,
		data: updateData,
		query: { lt: { status: isOnlyWaktuUpdate ? STATUS.FINALIZED : STATUS.ACTIVE } }
	});

	if (result) return result;

	return validateOrThrow(() => findRkaJadwalStatusById({ id }), {
		id,
		dataName: 'Jadwal RKA',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedErrorCode: 'JADWAL_LOCKED',
		lockedStatusCode: 422,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat diubah lagi`
	});
};

export const removeRkaJadwal = async (id: string) => {
	const result = await deleteRkaJadwal({ id, query: { lt: { status: STATUS.ACTIVE } } });
	if (result) return { deleted: true };

	return validateOrThrow(() => findRkaJadwalStatusById({ id }), {
		id,
		dataName: 'Jadwal RKA',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedErrorCode: 'JADWAL_LOCKED',
		lockedStatusCode: 422,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};

interface GetRkaJadwalOptions {
	isSipd?: number;
	tahun?: number;
}

export const getRkaJadwalActive = async (options: GetRkaJadwalOptions) => {
	return resolveOrThrow(() => findFirstRkaJadwal({ query: { ...options, status: STATUS.ACTIVE } }), {
		...options,
		dataName: 'Jadwal RKA'
	});
};
