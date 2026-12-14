import { STATUS } from '@core/constants/status';
import db from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';

import type { RkaSkpdInsert } from './rka-skpd.model';
import {
	countRkaSkpd,
	findManyRkaSkpd,
	findManyRkaSkpdKepala,
	findRkaSkpdById,
	findRkaSkpdJadwalStatus,
	findRkaSkpdKepalaById,
	insertRkaSkpdKepala,
	updateRkaSkpd,
	updateRkaSkpdKepala
} from './rka-skpd.repository';
import type {
	RkaSkpdKepalaCreateInput,
	RkaSkpdKepalaGetQueryInput,
	RkaSkpdKepalaUpdateInput
} from './rka-skpd.validator';

export const getRkaSkpdList = async (options: {
	jadwalId?: string;
	tahun?: number;
	search?: string;
	page?: number;
	limit?: number;
}) => {
	const { page = 1, limit = 10, jadwalId, tahun, search } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManyRkaSkpd({ jadwalId, tahun, search, limit, offset }),
		countRkaSkpd({ jadwalId, tahun, search })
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

export const getRkaSkpdById = async (id: string) => {
	return resolveOrThrow(() => findRkaSkpdById({ id }), { id, dataName: 'RKA SKPD' });
};

export const modifyRkaSkpd = async (
	id: string,
	data: Partial<RkaSkpdInsert>,
	session: SessionUser
) => {
	const updateData = { ...data, updatedBy: session.userId };
	const isSetPagu = typeof data.batasanPagu === 'number' || typeof data.pagu === 'number';
	return await db.transaction(async (tx) => {
		const result = await updateRkaSkpd({
			id,
			data: updateData,
			client: tx,
			query: { isJadwalOpen: isSetPagu }
		});
		if (!result) {
			return validateOrThrow(() => findRkaSkpdJadwalStatus({ id, client: tx }), {
				dataName: 'RKA SKPD',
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

		return await findRkaSkpdById({ id, client: tx });
	});
};

export const createRkaSkpdKepala = async (rkaSkpdId: string, input: RkaSkpdKepalaCreateInput) => {
	return await db.transaction(async (tx) => {
		await resolveOrThrow(() => findRkaSkpdJadwalStatus({ id: rkaSkpdId, client: tx }), {
			dataName: 'RKA SKPD',
			shouldError: (check) =>
				check?.statusJadwal !== STATUS.ACTIVE || check?.waktuSelesai < new Date(),
			errorStatusCode: 422,
			errorCode: (check) =>
				check?.statusJadwal !== STATUS.ACTIVE ? 'JADWAL_LOCKED' : 'JADWAL_EXPIRED',
			errorMessage: (check) =>
				check?.statusJadwal !== STATUS.ACTIVE
					? 'Data tidak dapat diubah karena jadwal anggaran sudah dikunci.'
					: 'Data tidak dapat diubah karena jadwal anggaran sudah melewati batas waktu.'
		});

		const [created] = await insertRkaSkpdKepala({ data: { rkaSkpdId, ...input }, client: tx });

		return created;
	});
};

export const modifyRkaSkpdKepala = async (id: string, input: RkaSkpdKepalaUpdateInput) => {
	return await db.transaction(async (tx) => {
		const existing = await resolveOrThrow(() => findRkaSkpdKepalaById({ id, client: tx }), {
			id,
			dataName: 'Kepala SKPD'
		});

		await resolveOrThrow(() => findRkaSkpdJadwalStatus({ id: existing.rkaSkpdId, client: tx }), {
			dataName: 'RKA SKPD',
			shouldError: (check) =>
				check?.statusJadwal !== STATUS.ACTIVE || check?.waktuSelesai < new Date(),
			errorStatusCode: 422,
			errorCode: (check) =>
				check?.statusJadwal !== STATUS.ACTIVE ? 'JADWAL_LOCKED' : 'JADWAL_EXPIRED',
			errorMessage: (check) =>
				check?.statusJadwal !== STATUS.ACTIVE
					? 'Data tidak dapat diubah karena jadwal anggaran sudah dikunci.'
					: 'Data tidak dapat diubah karena jadwal anggaran sudah melewati batas waktu.'
		});

		const [updated] = await updateRkaSkpdKepala({ id, data: input, client: tx });

		return updated;
	});
};

export const getRkaSkpdKepalaList = async (
	rkaSkpdId: string,
	options: RkaSkpdKepalaGetQueryInput
) => {
	const results = await findManyRkaSkpdKepala({
		rkaSkpdId,
		skpdId: options.skpdId,
		subSkpdId: options.subSkpdId
	});
	if (options.skpdId !== undefined || options.subSkpdId !== undefined) {
		return results[0] || null;
	}
	return results;
};
