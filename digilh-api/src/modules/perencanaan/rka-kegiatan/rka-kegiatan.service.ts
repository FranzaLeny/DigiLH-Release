import { STATUS } from '@core/constants/status';
import db from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';
import {
	type FindRkaJadwalStatusByIdParams,
	findRkaJadwalStatusById
} from '@modules/perencanaan/rka-jadwal/rka-jadwal.repository';

import type {
	RkaGiatCapaianInsert,
	RkaGiatHasilInsert,
	RkaGiatInsert,
	RkaGiatOutputInsert,
	RkaGiatUpdateInput
} from './rka-kegiatan.model';
import {
	type CountRkaGiatOptions,
	countRkaGiat,
	deleteRkaGiat,
	deleteRkaGiatCapaianByGiatId,
	deleteRkaGiatHasilByGiatId,
	deleteRkaGiatOutputByGiatId,
	findManyRkaGiat,
	findRkaGiatById,
	findRkaGiatJadwalStatus,
	insertRkaGiat,
	insertRkaGiatCapaianBatch,
	insertRkaGiatHasilBatch,
	insertRkaGiatOutputBatch,
	updateRkaGiat
} from './rka-kegiatan.repository';

export type RkaGiatCapaianInput = Omit<
	RkaGiatCapaianInsert,
	'rkaGiatId' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'
>;
export type RkaGiatHasilInput = Omit<
	RkaGiatHasilInsert,
	'rkaGiatId' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'
>;
export type RkaGiatOutputInput = Omit<
	RkaGiatOutputInsert,
	'rkaGiatId' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'
>;

export interface GetRkaGiatListOptions {
	page?: number;
	limit?: number;
	search?: string;
	tahun?: number;
	isPerubahan?: number;
	tahapId?: string;
	sort?: string | string[];
}

export const getRkaGiatList = async (options: GetRkaGiatListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManyRkaGiat({ options: { ...findOptions, limit, offset } }),
		countRkaGiat({ options: { ...findOptions } })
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

export const getRkaGiatCount = async (options: CountRkaGiatOptions) => {
	const count = await countRkaGiat({ options });
	return { count };
};

export const getRkaGiatById = async (id: string) => {
	return resolveOrThrow(() => findRkaGiatById({ id }), { dataName: 'RKA Kegiatan', id });
};

export const createRkaGiat = async (
	payload: Omit<RkaGiatInsert, 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'> & {
		capaian?: RkaGiatCapaianInput[] | null;
		hasil?: RkaGiatHasilInput[] | null;
		output?: RkaGiatOutputInput[] | null;
	},
	session: SessionUser
) => {
	const { capaian, hasil, output, ...giatData } = payload;

	const insertGiatData = {
		...giatData,
		createdBy: session.userId,
		updatedBy: session.userId
	} as RkaGiatInsert;

	return await db.transaction(async (tx) => {
		await ensureJadwalNotLocked({ id: giatData.jadwalId, client: tx });
		const newGiat = await insertRkaGiat({ data: insertGiatData, client: tx });
		let rkaGiatCapaian: Awaited<ReturnType<typeof insertRkaGiatCapaianBatch>> = [];
		let rkaGiatHasil: Awaited<ReturnType<typeof insertRkaGiatHasilBatch>> = [];
		let rkaGiatOutput: Awaited<ReturnType<typeof insertRkaGiatOutputBatch>> = [];

		if (capaian && capaian.length > 0) {
			const capaianData = capaian.map((item) => ({
				...item,
				rkaGiatId: newGiat.id,
				createdBy: session.userId,
				updatedBy: session.userId
			}));
			rkaGiatCapaian = await insertRkaGiatCapaianBatch(capaianData, tx);
		}

		if (hasil && hasil.length > 0) {
			const hasilData = hasil.map((item) => ({
				...item,
				rkaGiatId: newGiat.id,
				createdBy: session.userId,
				updatedBy: session.userId
			}));
			rkaGiatHasil = await insertRkaGiatHasilBatch(hasilData, tx);
		}

		if (output && output.length > 0) {
			const outputData = output.map((item) => ({
				...item,
				rkaGiatId: newGiat.id,
				createdBy: session.userId,
				updatedBy: session.userId
			}));
			rkaGiatOutput = await insertRkaGiatOutputBatch(outputData, tx);
		}

		return { ...newGiat, rkaGiatCapaian, rkaGiatHasil, rkaGiatOutput };
	});
};

export const modifyRkaGiat = async (
	id: string,
	payload: RkaGiatUpdateInput & {
		capaian?: RkaGiatCapaianInput[] | null;
		hasil?: RkaGiatHasilInput[] | null;
		output?: RkaGiatOutputInput[] | null;
	},
	session: SessionUser
) => {
	const { capaian, hasil, output, ...giatData } = payload;
	const updateGiatData: Partial<RkaGiatInsert> = { ...giatData, updatedBy: session.userId };

	return await db.transaction(async (tx) => {
		const updatedGiat = await updateRkaGiat({
			id,
			data: updateGiatData,
			client: tx,
			query: { isOpen: true }
		});

		if (!updatedGiat) {
			return validateOrThrow(() => findRkaGiatJadwalStatus({ id, client: tx }), {
				dataName: 'RKA Kegiatan',
				shouldLock: (check) =>
					check?.statusJadwal === STATUS.LOCKED || check?.waktuSelesai < new Date(),
				lockedStatusCode: 422,
				lockedErrorCode: (check) => {
					return check?.statusJadwal === STATUS.LOCKED ? 'JADWAL_LOCKED' : 'JADWAL_EXPIRED';
				},
				lockedMessage: (check) =>
					`Data tidak dapat diubah karena jadwal anggaran sudah ${check?.statusJadwal === STATUS.LOCKED ? 'dikunci' : 'melewati batas waktu'}.`
			});
		}

		let rkaGiatCapaian: Awaited<ReturnType<typeof insertRkaGiatCapaianBatch>> | undefined;
		let rkaGiatHasil: Awaited<ReturnType<typeof insertRkaGiatHasilBatch>> | undefined;
		let rkaGiatOutput: Awaited<ReturnType<typeof insertRkaGiatOutputBatch>> | undefined;

		if (capaian !== undefined) {
			await deleteRkaGiatCapaianByGiatId(id, tx);
			rkaGiatCapaian = [];
			if (capaian?.length) {
				const capaianData = capaian.map((item) => ({
					...item,
					rkaGiatId: id,
					createdBy: session.userId,
					updatedBy: session.userId
				}));
				rkaGiatCapaian = await insertRkaGiatCapaianBatch(capaianData, tx);
			}
		}

		if (hasil !== undefined) {
			await deleteRkaGiatHasilByGiatId(id, tx);
			rkaGiatHasil = [];
			if (hasil?.length) {
				const hasilData = hasil.map((item) => ({
					...item,
					rkaGiatId: id,
					createdBy: session.userId,
					updatedBy: session.userId
				}));
				rkaGiatHasil = await insertRkaGiatHasilBatch(hasilData, tx);
			}
		}

		if (output !== undefined) {
			await deleteRkaGiatOutputByGiatId(id, tx);
			rkaGiatOutput = [];
			if (output?.length) {
				const outputData = output.map((item) => ({
					...item,
					rkaGiatId: id,
					createdBy: session.userId,
					updatedBy: session.userId
				}));
				rkaGiatOutput = await insertRkaGiatOutputBatch(outputData, tx);
			}
		}

		return { ...updatedGiat, rkaGiatCapaian, rkaGiatHasil, rkaGiatOutput };
	});
};

export const removeRkaGiat = async (id: string) => {
	const result = await deleteRkaGiat({ id, query: { isOpen: true } });

	if (result) return { deleted: true };
	return validateOrThrow(() => findRkaGiatJadwalStatus({ id }), {
		dataName: 'RKA Kegiatan',
		shouldLock: (check) => check?.statusJadwal === STATUS.LOCKED || check?.waktuSelesai < new Date(),
		lockedStatusCode: 422,
		lockedErrorCode: (check) => {
			return check?.statusJadwal === STATUS.LOCKED ? 'JADWAL_LOCKED' : 'JADWAL_EXPIRED';
		},
		lockedMessage: (check) =>
			`Data tidak dapat dihapus karena jadwal anggaran ${check?.statusJadwal === STATUS.LOCKED ? 'sudah dikunci' : 'sudah melewati batas waktu'}.`
	});
};

const ensureJadwalNotLocked = async (params: FindRkaJadwalStatusByIdParams) => {
	return resolveOrThrow(() => findRkaJadwalStatusById(params), {
		shouldError: (check) =>
			check?.status === STATUS.LOCKED || check === undefined || check?.waktuSelesai < new Date(),
		errorCode: (check) => (check?.status === STATUS.LOCKED ? 'JADWAL_LOCKED' : 'JADWAL_EXPIRED'),
		errorMessage: (check) =>
			check?.status === STATUS.LOCKED
				? 'Data tidak dapat diubah karena jadwal anggaran sudah dikunci.'
				: 'Data tidak dapat diubah karena jadwal anggaran sudah melewati batas waktu.',
		errorStatusCode: 422,
		notFoundMessage: 'Data jadwal tidak ditemukan.',
		dataName: 'Jadwal RKA'
	});
};
