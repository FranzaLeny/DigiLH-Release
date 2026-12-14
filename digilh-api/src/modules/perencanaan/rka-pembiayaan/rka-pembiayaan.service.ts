import { STATUS } from '@core/constants/status';
import db from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';
import {
	type FindRkaJadwalStatusByIdParams,
	findRkaJadwalStatusById
} from '@modules/perencanaan/rka-jadwal/rka-jadwal.repository';

import type { RkaPembiayaanInsert } from './rka-pembiayaan.model';
import {
	countRkaPembiayaan,
	deleteRkaPembiayaan,
	findManyRkaPembiayaan,
	findRkaPembiayaanById,
	findRkaPembiayaanJadwalStatus,
	insertRkaPembiayaan,
	updateRkaPembiayaan
} from './rka-pembiayaan.repository';

const ensureJadwalNotLocked = async (params: FindRkaJadwalStatusByIdParams) => {
	return resolveOrThrow(() => findRkaJadwalStatusById(params), {
		shouldError: (check) =>
			check?.status !== STATUS.ACTIVE || check === undefined || check?.waktuSelesai < new Date(),
		errorCode: (check) => (check?.status !== STATUS.ACTIVE ? 'JADWAL_LOCKED' : 'JADWAL_EXPIRED'),
		errorMessage: (check) =>
			check?.status !== STATUS.ACTIVE
				? 'Data tidak dapat diubah karena jadwal anggaran sudah dikunci.'
				: 'Data tidak dapat diubah karena jadwal anggaran sudah melewati batas waktu.',
		errorStatusCode: 422,
		notFoundMessage: 'Data jadwal tidak ditemukan.',
		dataName: 'Jadwal RKA'
	});
};

const calculateKoefisienAndTotal = (
	volume: string | number = 0,
	nilai: number | string = 0,
	satuan = ''
) => {
	const volNum = Number(volume);
	const nilaiNum = Number(nilai);
	const totalNum = volNum * nilaiNum;

	const volStr = volNum.toString();
	const koefisien = `${volStr} ${satuan}`;
	const total = Math.round(totalNum);

	return { koefisien, total, volume: volNum, nilai: nilaiNum, satuan };
};

export const getRkaPembiayaanList = async (options: {
	jadwalId: string;
	page?: number;
	limit?: number;
}) => {
	const { page = 1, limit = 50, jadwalId } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManyRkaPembiayaan({ jadwalId, limit, offset }),
		countRkaPembiayaan({ jadwalId })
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

export const getRkaPembiayaanById = async (id: string) => {
	return resolveOrThrow(() => findRkaPembiayaanById({ id }), { id, dataName: 'RKA Pembiayaan' });
};

export const createRkaPembiayaan = async (
	payload: Omit<
		RkaPembiayaanInsert,
		'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt' | 'koefisien' | 'total'
	>,
	session: SessionUser
) => {
	const { volume, nilai, satuan, ...rest } = payload;
	const jadwalId = rest.jadwalId;
	const calculationResult = calculateKoefisienAndTotal(volume, nilai, satuan);

	const insertData: RkaPembiayaanInsert = {
		...rest,
		...calculationResult,
		createdBy: session.userId,
		updatedBy: session.userId
	};

	return await db.transaction(async (tx) => {
		await ensureJadwalNotLocked({ id: jadwalId, client: tx });

		return await insertRkaPembiayaan({ data: insertData, client: tx });
	});
};

export const modifyRkaPembiayaan = async (
	id: string,
	payload: Partial<
		Omit<
			RkaPembiayaanInsert,
			'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt' | 'koefisien' | 'total'
		>
	>,
	session: SessionUser
) => {
	const { volume, nilai, satuan, ...rest } = payload;
	const calculationResult = calculateKoefisienAndTotal(volume, nilai, satuan);

	let updateData: Partial<RkaPembiayaanInsert> = { ...rest, updatedBy: session.userId };
	if (volume && nilai && satuan) {
		updateData = { ...updateData, ...calculationResult };
	}

	return await db.transaction(async (tx) => {
		const result = await updateRkaPembiayaan({
			id,
			data: updateData,
			client: tx,
			query: { isJadwalOpen: true }
		});
		if (!result) {
			return validateOrThrow(() => findRkaPembiayaanJadwalStatus({ id, client: tx }), {
				dataName: 'RKA Pembiayaan',
				shouldLock: (check) =>
					check?.statusJadwal !== STATUS.ACTIVE || check?.waktuSelesai < new Date(),
				lockedStatusCode: 422,
				lockedErrorCode: (check) => {
					return check?.statusJadwal !== STATUS.ACTIVE ? 'JADWAL_LOCKED' : 'JADWAL_EXPIRED';
				},
				lockedMessage: (check) =>
					check?.statusJadwal !== STATUS.ACTIVE
						? 'Data tidak dapat diubah karena jadwal anggaran sudah dikunci.'
						: 'Data tidak dapat diubah karena jadwal anggaran sudah melewati batas waktu.'
			});
		}
		return result;
	});
};

export const removeRkaPembiayaan = async (id: string) => {
	return await db.transaction(async (tx) => {
		const result = await deleteRkaPembiayaan({ id, client: tx, query: { isJadwalOpen: true } });
		if (!result) {
			return validateOrThrow(() => findRkaPembiayaanJadwalStatus({ id, client: tx }), {
				dataName: 'RKA Pembiayaan',
				shouldLock: (check) =>
					check?.statusJadwal !== STATUS.ACTIVE || check?.waktuSelesai < new Date(),
				lockedStatusCode: 422,
				lockedErrorCode: (check) => {
					return check?.statusJadwal !== STATUS.ACTIVE ? 'JADWAL_LOCKED' : 'JADWAL_EXPIRED';
				},
				lockedMessage: (check) =>
					check?.statusJadwal !== STATUS.ACTIVE
						? 'Data tidak dapat dihapus karena jadwal anggaran sudah dikunci.'
						: 'Data tidak dapat dihapus karena jadwal anggaran sudah melewati batas waktu.'
			});
		}

		return { deleted: true };
	});
};
