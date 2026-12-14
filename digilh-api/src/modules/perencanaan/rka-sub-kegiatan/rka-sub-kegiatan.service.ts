import { STATUS } from '@core/constants/status';
import db from '@core/lib/db';
import type { SessionUser } from '@core/middlewares/auth';
import { resolveOrThrow, validateOrThrow } from '@core/utils/error';
import {
	type FindRkaJadwalStatusByIdParams,
	findRkaJadwalStatusById
} from '@modules/perencanaan/rka-jadwal/rka-jadwal.repository';

import type {
	RkaSubGiatDanaInsert,
	RkaSubGiatInsert,
	RkaSubGiatLabelInsert,
	RkaSubGiatLokasiInsert,
	RkaSubGiatOutputInsert,
	RkaSubGiatTagInsert
} from './rka-sub-kegiatan.model';
import {
	type CountRkaSubGiatOptions,
	countRkaSubGiat,
	deleteRkaSubGiat,
	deleteRkaSubGiatDanaBySubGiatId,
	deleteRkaSubGiatLabelBySubGiatId,
	deleteRkaSubGiatLokasiBySubGiatId,
	deleteRkaSubGiatOutputBySubGiatId,
	deleteRkaSubGiatTagBySubGiatId,
	type FindManyRkaSubGiatOptions,
	type FindRkaSubGiatByIdParams,
	findManyRkaSubGiat,
	findRkaSubGiatById,
	findRkaSubGiatJadwalStatus,
	insertRkaSubGiat,
	insertRkaSubGiatDanaBatch,
	insertRkaSubGiatLabelBatch,
	insertRkaSubGiatLokasiBatch,
	insertRkaSubGiatOutputBatch,
	insertRkaSubGiatTagBatch,
	updateRkaSubGiat
} from './rka-sub-kegiatan.repository';

export type RkaSubGiatDanaInput = Omit<
	RkaSubGiatDanaInsert,
	'rkaSubGiatId' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'
>;
export type RkaSubGiatLabelInput = Omit<
	RkaSubGiatLabelInsert,
	'rkaSubGiatId' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'
>;
export type RkaSubGiatLokasiInput = Omit<
	RkaSubGiatLokasiInsert,
	'rkaSubGiatId' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'
>;
export type RkaSubGiatOutputInput = Omit<
	RkaSubGiatOutputInsert,
	'rkaSubGiatId' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'
>;
export type RkaSubGiatTagInput = Omit<
	RkaSubGiatTagInsert,
	'rkaSubGiatId' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'
>;

export type GetRkaSubGiatListOptions = FindManyRkaSubGiatOptions & { page?: number };

export const getRkaSubGiatList = async (options: GetRkaSubGiatListOptions) => {
	const { page = 1, limit = 10, ...findOptions } = options;
	const offset = (page - 1) * limit;

	const [data, total] = await Promise.all([
		findManyRkaSubGiat({ options: { ...findOptions, limit, offset } }),
		countRkaSubGiat({ options: { ...findOptions } })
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

export const getRkaSubGiatCount = async (options: CountRkaSubGiatOptions) => {
	const result = await countRkaSubGiat({ options });
	return { count: result };
};

export const getRkaSubGiatById = async (params: Omit<FindRkaSubGiatByIdParams, 'client'>) => {
	return resolveOrThrow(() => findRkaSubGiatById(params), { dataName: 'RKA Sub Kegiatan' });
};

export const createRkaSubGiat = async (
	payload: Omit<RkaSubGiatInsert, 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'> & {
		dana?: RkaSubGiatDanaInput[] | null;
		label?: RkaSubGiatLabelInput[] | null;
		lokasi?: RkaSubGiatLokasiInput[] | null;
		output?: RkaSubGiatOutputInput[] | null;
		tag?: RkaSubGiatTagInput[] | null;
	},
	session: SessionUser
) => {
	const { dana, label, lokasi, output, tag, ...subGiatData } = payload;

	const insertData = {
		...subGiatData,
		createdBy: session.userId,
		updatedBy: session.userId
	} as RkaSubGiatInsert;

	return await db.transaction(async (tx) => {
		await ensureJadwalNotLocked({ id: subGiatData.jadwalId, client: tx });
		const newSubGiat = await insertRkaSubGiat({ data: insertData, client: tx });
		let rkaSubGiatDana: Awaited<ReturnType<typeof insertRkaSubGiatDanaBatch>> = [];
		let rkaSubGiatLabel: Awaited<ReturnType<typeof insertRkaSubGiatLabelBatch>> = [];
		let rkaSubGiatLokasi: Awaited<ReturnType<typeof insertRkaSubGiatLokasiBatch>> = [];
		let rkaSubGiatOutput: Awaited<ReturnType<typeof insertRkaSubGiatOutputBatch>> = [];
		let rkaSubGiatTag: Awaited<ReturnType<typeof insertRkaSubGiatTagBatch>> = [];

		if (dana && dana.length > 0) {
			const danaData = dana.map((item) => ({
				...item,
				rkaSubGiatId: newSubGiat.id,
				createdBy: session.userId,
				updatedBy: session.userId
			}));
			rkaSubGiatDana = await insertRkaSubGiatDanaBatch(danaData, tx);
		}

		if (label && label.length > 0) {
			const labelData = label.map((item) => ({
				...item,
				rkaSubGiatId: newSubGiat.id,
				createdBy: session.userId,
				updatedBy: session.userId
			}));
			rkaSubGiatLabel = await insertRkaSubGiatLabelBatch(labelData, tx);
		}

		if (lokasi && lokasi.length > 0) {
			const lokasiData = lokasi.map((item) => ({
				...item,
				rkaSubGiatId: newSubGiat.id,
				createdBy: session.userId,
				updatedBy: session.userId
			}));
			rkaSubGiatLokasi = await insertRkaSubGiatLokasiBatch(lokasiData, tx);
		}

		if (output && output.length > 0) {
			const outputData = output.map((item) => ({
				...item,
				rkaSubGiatId: newSubGiat.id,
				createdBy: session.userId,
				updatedBy: session.userId
			}));
			rkaSubGiatOutput = await insertRkaSubGiatOutputBatch(outputData, tx);
		}

		if (tag && tag.length > 0) {
			const tagData = tag.map((item) => ({
				...item,
				rkaSubGiatId: newSubGiat.id,
				createdBy: session.userId,
				updatedBy: session.userId
			}));
			rkaSubGiatTag = await insertRkaSubGiatTagBatch(tagData, tx);
		}

		return {
			...newSubGiat,
			rkaSubGiatDana,
			rkaSubGiatLabel,
			rkaSubGiatLokasi,
			rkaSubGiatOutput,
			rkaSubGiatTag
		};
	});
};

export const modifyRkaSubGiat = async (
	id: string,
	payload: Partial<RkaSubGiatInsert> & {
		dana?: RkaSubGiatDanaInput[] | null;
		label?: RkaSubGiatLabelInput[] | null;
		lokasi?: RkaSubGiatLokasiInput[] | null;
		output?: RkaSubGiatOutputInput[] | null;
		tag?: RkaSubGiatTagInput[] | null;
	},
	session: SessionUser
) => {
	const { dana, label, lokasi, output, tag, ...subGiatData } = payload;
	const updateData: Partial<RkaSubGiatInsert> = { ...subGiatData, updatedBy: session.userId };

	const lockFields = ['kunciBl', 'kunciBlRinci'];
	const isLockFieldsOnly =
		Object.keys(subGiatData).length > 0 &&
		Object.keys(subGiatData).some((key) => lockFields.includes(key));
	const isRkaSubGiatRinciOpening = subGiatData.kunciBlRinci === 0;
	const isRkaSubGiatOpening = subGiatData.kunciBl === 0;
	const isRkaSubGiatRinciClosing = subGiatData.kunciBlRinci === 1;
	const isRkaSubGiatClosing = subGiatData.kunciBl === 1;
	const mustBeJadwalOpened = !isLockFieldsOnly || isRkaSubGiatRinciOpening || isRkaSubGiatOpening;
	const mustBeRkaSubGiatOpened = !isLockFieldsOnly || isRkaSubGiatClosing;
	return await db.transaction(async (tx) => {
		const updatedSubGiat = await updateRkaSubGiat({
			id,
			data: updateData,
			client: tx,
			query: {
				isRkaSubGiatRinciOpen: isRkaSubGiatRinciClosing,
				isRkaSubGiatOpen: mustBeRkaSubGiatOpened,
				isJadwalOpen: mustBeJadwalOpened
			}
		});

		if (!updatedSubGiat) {
			return validateOrThrow(() => findRkaSubGiatJadwalStatus({ id, client: tx }), {
				dataName: 'RKA Sub Kegiatan',
				shouldLock: (check) =>
					check?.statusJadwal === STATUS.LOCKED ||
					check?.kunciBl === 1 ||
					check?.waktuSelesai < new Date(),
				lockedStatusCode: 422,
				lockedErrorCode: (check) => {
					return check?.statusJadwal === STATUS.LOCKED
						? 'JADWAL_LOCKED'
						: check?.waktuSelesai < new Date()
							? 'JADWAL_EXPIRED'
							: 'RKA_SUB_KEGIATAN_LOCKED';
				},
				lockedMessage: (check) =>
					check?.statusJadwal === STATUS.LOCKED
						? 'Data tidak dapat diubah karena jadwal anggaran sudah dikunci.'
						: check?.waktuSelesai < new Date()
							? 'Data tidak dapat diubah karena jadwal anggaran sudah melewati batas waktu.'
							: 'Data tidak dapat diubah karena rka sub kegiatan sudah dikunci.'
			});
		}
		let rkaSubGiatDana: Awaited<ReturnType<typeof insertRkaSubGiatDanaBatch>> | undefined;
		let rkaSubGiatLabel: Awaited<ReturnType<typeof insertRkaSubGiatLabelBatch>> | undefined;
		let rkaSubGiatLokasi: Awaited<ReturnType<typeof insertRkaSubGiatLokasiBatch>> | undefined;
		let rkaSubGiatOutput: Awaited<ReturnType<typeof insertRkaSubGiatOutputBatch>> | undefined;
		let rkaSubGiatTag: Awaited<ReturnType<typeof insertRkaSubGiatTagBatch>> | undefined;
		if (dana !== undefined) {
			await deleteRkaSubGiatDanaBySubGiatId(id, tx);
			rkaSubGiatDana = [];
			if (dana?.length) {
				const danaData = dana?.map((item) => ({
					...item,
					rkaSubGiatId: id,
					createdBy: session.userId,
					updatedBy: session.userId
				}));
				rkaSubGiatDana = await insertRkaSubGiatDanaBatch(danaData, tx);
			}
		}

		if (label !== undefined) {
			await deleteRkaSubGiatLabelBySubGiatId(id, tx);
			rkaSubGiatLabel = [];
			if (label?.length) {
				const labelData = label.map((item) => ({
					...item,
					rkaSubGiatId: id,
					createdBy: session.userId,
					updatedBy: session.userId
				}));
				rkaSubGiatLabel = await insertRkaSubGiatLabelBatch(labelData, tx);
			}
		}

		if (lokasi !== undefined) {
			await deleteRkaSubGiatLokasiBySubGiatId(id, tx);
			rkaSubGiatLokasi = [];
			if (lokasi?.length) {
				const lokasiData = lokasi.map((item) => ({
					...item,
					rkaSubGiatId: id,
					createdBy: session.userId,
					updatedBy: session.userId
				}));
				rkaSubGiatLokasi = await insertRkaSubGiatLokasiBatch(lokasiData, tx);
			}
		}

		if (output !== undefined) {
			await deleteRkaSubGiatOutputBySubGiatId(id, tx);
			rkaSubGiatOutput = [];
			if (output?.length) {
				const outputData = output.map((item) => ({
					...item,
					rkaSubGiatId: id,
					createdBy: session.userId,
					updatedBy: session.userId
				}));
				rkaSubGiatOutput = await insertRkaSubGiatOutputBatch(outputData, tx);
			}
		}

		if (tag !== undefined) {
			await deleteRkaSubGiatTagBySubGiatId(id, tx);
			rkaSubGiatTag = [];
			if (tag?.length) {
				const tagData = tag.map((item) => ({
					...item,
					rkaSubGiatId: id,
					createdBy: session.userId,
					updatedBy: session.userId
				}));
				rkaSubGiatTag = await insertRkaSubGiatTagBatch(tagData, tx);
			}
		}

		return {
			...updatedSubGiat,
			rkaSubGiatDana,
			rkaSubGiatLabel,
			rkaSubGiatLokasi,
			rkaSubGiatOutput,
			rkaSubGiatTag
		};
	});
};

export const removeRkaSubGiat = async (id: string) => {
	const result = await deleteRkaSubGiat({
		id,
		query: { isJadwalOpen: true, isRkaSubGiatOpen: true }
	});

	if (result) return { deleted: true };
	return validateOrThrow(() => findRkaSubGiatJadwalStatus({ id }), {
		dataName: 'RKA Sub Kegiatan',
		shouldLock: (check) =>
			check?.statusJadwal === STATUS.LOCKED ||
			check?.kunciBl === 1 ||
			check?.waktuSelesai < new Date(),
		lockedStatusCode: 422,
		lockedErrorCode: (check) => {
			return check?.statusJadwal === STATUS.LOCKED
				? 'JADWAL_LOCKED'
				: check?.waktuSelesai < new Date()
					? 'JADWAL_EXPIRED'
					: 'RKA_SUB_KEGIATAN_LOCKED';
		},
		lockedMessage: (check) =>
			check?.statusJadwal === STATUS.LOCKED
				? 'Data tidak dapat dihapus karena jadwal anggaran sudah dikunci.'
				: check?.waktuSelesai < new Date()
					? 'Data tidak dapat dihapus karena jadwal anggaran sudah melewati batas waktu.'
					: 'Data tidak dapat dihapus karena rka sub kegiatan sudah dikunci.'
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
