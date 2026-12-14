import { STATUS } from '@core/constants/status';
import db from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';
import {
	type FindRkaJadwalStatusByIdParams,
	findRkaJadwalStatusById
} from '@modules/perencanaan/rka-jadwal/rka-jadwal.repository';

import type { RkaPendapatanInsert } from './rka-pendapatan.model';
import {
	countRkaPendapatan,
	deleteRkaPendapatan,
	findManyRkaPendapatan,
	findRkaPendapatanById,
	findRkaPendapatanJadwalStatus,
	insertRkaPendapatan,
	updateRkaPendapatan
} from './rka-pendapatan.repository';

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

export const getRkaPendapatanList = async (options: {
	skpdId: string;
	jadwalId: string;
	unitId?: string;
	page?: number;
	limit?: number;
}) => {
	const { page = 1, limit = 50, skpdId, jadwalId, unitId } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManyRkaPendapatan({ skpdId, jadwalId, unitId, limit, offset }),
		countRkaPendapatan({ skpdId, jadwalId, unitId })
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

export const getRkaPendapatanById = async (id: string) => {
	return resolveOrThrow(() => findRkaPendapatanById({ id }), { id, dataName: 'RKA Pendapatan' });
};

export const createRkaPendapatan = async (
	payload: Omit<
		RkaPendapatanInsert,
		| 'createdBy'
		| 'updatedBy'
		| 'createdAt'
		| 'updatedAt'
		| 'koefisien'
		| 'total'
		| 'koefisienMurni'
		| 'totalMurni'
	>,
	session: SessionUser
) => {
	const { volume, nilai, satuan, volumeMurni, nilaiMurni, satuanMurni, ...rest } = payload;
	const jadwalId = rest.jadwalId;
	const calculationResult = calculateKoefisienAndTotal(volume, nilai, satuan);
	const calculationMurniResult = calculateKoefisienAndTotal(
		volumeMurni || '0',
		nilaiMurni || 0,
		satuanMurni || ''
	);
	let insertData: RkaPendapatanInsert = {
		...rest,
		...calculationResult,
		createdBy: session.userId,
		updatedBy: session.userId
	};

	if (volumeMurni && nilaiMurni && satuanMurni) {
		insertData = {
			...insertData,
			volumeMurni: calculationMurniResult.volume,
			satuanMurni: calculationMurniResult.satuan,
			nilaiMurni: calculationMurniResult.nilai,
			koefisienMurni: calculationMurniResult.koefisien,
			totalMurni: calculationMurniResult.total
		};
	}
	return await db.transaction(async (tx) => {
		await ensureJadwalNotLocked({ id: jadwalId, client: tx });

		return await insertRkaPendapatan({ data: insertData, client: tx });
	});
};

export const modifyRkaPendapatan = async (
	id: string,
	payload: Partial<
		Omit<
			RkaPendapatanInsert,
			| 'createdBy'
			| 'updatedBy'
			| 'createdAt'
			| 'updatedAt'
			| 'koefisien'
			| 'total'
			| 'koefisienMurni'
			| 'totalMurni'
		>
	>,
	session: SessionUser
) => {
	const { volume, nilai, satuan, volumeMurni, nilaiMurni, satuanMurni, ...rest } = payload;
	const calculationResult = calculateKoefisienAndTotal(volume, nilai, satuan);
	const calculationMurniResult = calculateKoefisienAndTotal(
		volumeMurni || '0',
		nilaiMurni || 0,
		satuanMurni || ''
	);

	let updateData: Partial<RkaPendapatanInsert> = { ...rest, updatedBy: session.userId };
	if (volume && nilai && satuan) {
		updateData = { ...updateData, ...calculationResult };
	}
	if (volumeMurni && nilaiMurni && satuanMurni) {
		updateData = {
			...updateData,
			volumeMurni: calculationMurniResult.volume,
			satuanMurni: calculationMurniResult.satuan,
			nilaiMurni: calculationMurniResult.nilai,
			koefisienMurni: calculationMurniResult.koefisien,
			totalMurni: calculationMurniResult.total
		};
	}
	return await db.transaction(async (tx) => {
		const result = await updateRkaPendapatan({
			id,
			data: updateData,
			client: tx,
			query: { isJadwalOpen: true }
		});
		if (!result) {
			return validateOrThrow(() => findRkaPendapatanJadwalStatus({ id, client: tx }), {
				dataName: 'RKA Pendapatan',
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

export const removeRkaPendapatan = async (id: string) => {
	return await db.transaction(async (tx) => {
		const result = await deleteRkaPendapatan({ id, client: tx, query: { isJadwalOpen: true } });
		if (!result) {
			return validateOrThrow(() => findRkaPendapatanJadwalStatus({ id, client: tx }), {
				dataName: 'RKA Pendapatan',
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
