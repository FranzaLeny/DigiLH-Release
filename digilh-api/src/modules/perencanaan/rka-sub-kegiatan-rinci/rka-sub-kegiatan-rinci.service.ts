import { STATUS } from '@core/constants/status';
import type { SessionUser } from '@core/middlewares/auth';
import { AppError, resolveOrThrow } from '@core/utils/error';
import { findManyAkunByCodes } from '@modules/perencanaan/akun/akun.repository';
import {
	getRkaLockErrorCode,
	getRkaLockErrorMessage
} from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.helper';
import {
	type FindRkaSubGiatJadwalStatusParams,
	findRkaSubGiatJadwalStatus
} from '@modules/perencanaan/rka-sub-kegiatan/rka-sub-kegiatan.repository';
import db, { type DbTransaction } from '@/core/lib/db';

import { resolveAndValidateRinciPayload } from './rka-sub-kegiatan-rinci.calc';
import { appendJumlahSubKegiatanRow, flattenAkunHierarchy } from './rka-sub-kegiatan-rinci.flatten';
import type {
	RkaSubGiatRinciCreateInput,
	RkaSubGiatRinciInsert,
	RkaSubGiatRinciUpdateInput
} from './rka-sub-kegiatan-rinci.model';
import {
	deleteRkaSubGiatRinci,
	type FindManyRkaSubGiatRinciOptions,
	findManyRkaSubGiatRinci,
	findRkaRinciForModify,
	findRkaRinciSubGiatJadwalStatus,
	findRkaSubGiatContextForRinciList,
	findRkaSubGiatRinciById,
	insertRkaSubGiatRinci,
	updateRkaSubGiatRinci
} from './rka-sub-kegiatan-rinci.repository';
import { buildAkunHierarchyTree, calculateBottomUpTotals } from './rka-sub-kegiatan-rinci.tree';

const ensureSubGiatNotLocked = async (
	params: FindRkaSubGiatJadwalStatusParams,
	actionWord = 'diubah'
) => {
	return resolveOrThrow(() => findRkaSubGiatJadwalStatus(params), {
		dataName: 'RKA Sub Kegiatan',
		shouldError: (check) =>
			check.statusJadwal !== STATUS.ACTIVE ||
			check.kunciBlRinci === 1 ||
			check.kunciBl === 1 ||
			check.waktuSelesai < new Date(),
		errorStatusCode: 422,
		errorCode: (check) => getRkaLockErrorCode(check),
		errorMessage: (check) => getRkaLockErrorMessage(check, actionWord)
	});
};

const ensureRkaSubGiatRinciNotLocked = async (
	id: string,
	client: typeof db | DbTransaction,
	action: 'modify' | 'remove'
) => {
	const actionWord = action === 'modify' ? 'diubah' : 'dihapus';
	return resolveOrThrow(() => findRkaRinciSubGiatJadwalStatus({ id, client }), {
		dataName: 'Rincian Sub Kegiatan',
		id,
		shouldError: (check) =>
			check.statusJadwal !== STATUS.ACTIVE ||
			check.kunciBlRinci === 1 ||
			check.kunciBl === 1 ||
			(check.waktuSelesai !== null && check.waktuSelesai < new Date()),
		errorStatusCode: 422,
		errorCode: (check) => getRkaLockErrorCode(check),
		errorMessage: (check) => getRkaLockErrorMessage(check, actionWord)
	});
};

export const getRkaSubGiatRinciList = async (options: FindManyRkaSubGiatRinciOptions) => {
	const context = await resolveOrThrow(
		() => findRkaSubGiatContextForRinciList({ rkaSubGiatId: options.rkaSubGiatId }),
		{ id: options.rkaSubGiatId, dataName: 'RKA Sub Kegiatan' }
	);

	const rinciItems = await findManyRkaSubGiatRinci({ options });
	if (rinciItems.length === 0) {
		return { items: [], totalHarga: 0, totalHargaMurni: 0 };
	}

	const akunLookup = new Map<string, { namaAkun: string; level: number }>();
	const allAkunCodes = new Set<string>();

	for (const item of rinciItems) {
		const parts = item.kodeAkun.split('.');
		akunLookup.set(item.kodeAkun, { namaAkun: item.akunNama ?? '-', level: parts.length });
		for (let i = 1; i < parts.length; i++) {
			allAkunCodes.add(parts.slice(0, i).join('.'));
		}
	}

	const parentAkunList = await findManyAkunByCodes({ codes: [...allAkunCodes] });
	for (const a of parentAkunList) {
		akunLookup.set(a.kodeAkun, { namaAkun: a.namaAkun, level: a.level });
	}

	const isPerubahan = context.isPerubahan === 1;
	const { roots, mappedDanaList } = buildAkunHierarchyTree({
		subGiatRinciItems: rinciItems,
		akunLookup,
		rkaSubGiatDanaList: context.rkaSubGiatDana,
		kodeSubGiat: context.kodeSubGiat
	});

	const { globalTotalHarga, globalTotalHargaMurni } = calculateBottomUpTotals(roots);
	const flattened = flattenAkunHierarchy(roots, isPerubahan, mappedDanaList);
	const items = appendJumlahSubKegiatanRow({
		rincianRows: flattened,
		subGiatId: context.id,
		globalTotalHarga,
		globalTotalHargaMurni,
		isPerubahan
	});

	return {
		items,
		totalHarga: globalTotalHarga,
		totalHargaMurni: isPerubahan ? globalTotalHargaMurni : 0
	};
};

export const getRkaSubGiatRinciById = async (id: string) => {
	return resolveOrThrow(() => findRkaSubGiatRinciById({ id }), {
		id,
		dataName: 'Rincian RKA Sub Kegiatan'
	});
};

export const createRkaSubGiatRinci = async (
	data: RkaSubGiatRinciCreateInput,
	session: SessionUser
) => {
	return db.transaction(async (tx) => {
		const subGiatCheck = await ensureSubGiatNotLocked(
			{ id: data.rkaSubGiatId, client: tx },
			'ditambahkan'
		);

		const resolved = await resolveAndValidateRinciPayload({
			client: tx,
			subGiat: {
				id: subGiatCheck.id,
				rkaSubGiatAktifId: subGiatCheck.rkaSubGiatAktifId,
				tahun: subGiatCheck.tahun
			},
			merged: {
				jenisBl: data.jenisBl,
				akunId: data.akunId,
				kelompokId: data.kelompokId,
				keteranganId: data.keteranganId,
				rkaSubGiatDanaId: data.rkaSubGiatDanaId,
				standarHargaId: data.standarHargaId,
				hargaSatuan: data.hargaSatuan ?? 0,
				pajak: data.pajak ?? 0,
				vol1: data.vol1,
				vol2: data.vol2,
				vol3: data.vol3,
				vol4: data.vol4,
				sat1: data.sat1,
				sat2: data.sat2,
				sat3: data.sat3,
				sat4: data.sat4
			},
			checkRelations: { akun: true, kelompok: true, keterangan: true, dana: true, standarHarga: true },
			allowZeroVolume: false
		});

		const insertData: RkaSubGiatRinciInsert = {
			...data,
			...resolved,
			kodeAkun: resolved.kodeAkun ?? '',
			hargaSatuanMurni: 0,
			pajakMurni: 0,
			totalHargaMurni: 0,
			volumeMurni: null,
			koefisienMurni: null,
			createdBy: session.userId,
			updatedBy: session.userId
		};

		return await insertRkaSubGiatRinci({ data: insertData, client: tx });
	});
};

export const modifyRkaSubGiatRinci = async (
	id: string,
	data: RkaSubGiatRinciUpdateInput,
	session: SessionUser
) => {
	return await db.transaction(async (tx) => {
		const found = await resolveOrThrow(() => findRkaRinciForModify({ id, client: tx }), {
			id,
			dataName: 'Rincian Sub Kegiatan',
			shouldError: (check) =>
				check.statusJadwal !== STATUS.ACTIVE ||
				check.kunciBlRinci === 1 ||
				check.kunciBl === 1 ||
				check.waktuSelesai < new Date(),
			errorStatusCode: 422,
			errorCode: (check) => getRkaLockErrorCode(check),
			errorMessage: (check) => getRkaLockErrorMessage(check, 'diubah')
		});
		const existing = found.rinci;

		const hasMurniData = (existing.totalHargaMurni ?? 0) > 0 || (existing.volumeMurni ?? 0) > 0;
		const isPerubahanMurniItem = found.isPerubahan === 1 && hasMurniData;

		if (isPerubahanMurniItem) {
			const jenisBlChanged = data.jenisBl !== undefined && data.jenisBl !== existing.jenisBl;
			const akunChanged = data.akunId !== undefined && data.akunId !== existing.akunId;
			const standarHargaChanged =
				data.standarHargaId !== undefined && data.standarHargaId !== existing.standarHargaId;

			if (jenisBlChanged || akunChanged || standarHargaChanged) {
				throw new AppError({
					statusCode: 422,
					errorCode: 'RINCIAN_MURNI_IMMUTABLE_FIELD',
					message:
						'Objek belanja, rekening/akun, dan komponen standar harga pada rincian anggaran murni tidak dapat diubah di jadwal perubahan.'
				});
			}
		}

		const {
			rkaSubGiatId: _ignoredSubGiatId,
			hargaSatuanMurni: _ignoredHargaMurni,
			pajakMurni: _ignoredPajakMurni,
			totalHargaMurni: _ignoredTotalMurni,
			volumeMurni: _ignoredVolumeMurni,
			koefisienMurni: _ignoredKoefisienMurni,
			kodeAkun: _ignoredKodeAkun,
			kodeStandarHarga: _ignoredKodeStandarHarga,
			namaStandarHarga: _ignoredNamaStandarHarga,
			spek: _ignoredSpek,
			sshLocked: _ignoredSshLocked,
			volume: _ignoredVolume,
			koefisien: _ignoredKoefisien,
			totalHarga: _ignoredTotalHarga,
			...sanitizedData
		} = data;

		const jenisBlChanged =
			sanitizedData.jenisBl !== undefined && sanitizedData.jenisBl !== existing.jenisBl;
		const akunChanged =
			sanitizedData.akunId !== undefined && sanitizedData.akunId !== existing.akunId;
		const standarHargaChanged =
			sanitizedData.standarHargaId !== undefined &&
			sanitizedData.standarHargaId !== existing.standarHargaId;

		const mergedJenisBl = sanitizedData.jenisBl ?? existing.jenisBl;
		const mergedAkunId = sanitizedData.akunId ?? existing.akunId;
		const mergedStandarHargaId =
			sanitizedData.standarHargaId !== undefined
				? sanitizedData.standarHargaId
				: existing.standarHargaId;

		const resolved = await resolveAndValidateRinciPayload({
			client: tx,
			subGiat: {
				id: existing.rkaSubGiatId,
				rkaSubGiatAktifId: found.rkaSubGiatAktifId,
				tahun: found.tahun
			},
			merged: {
				jenisBl: mergedJenisBl,
				akunId: mergedAkunId,
				kelompokId: sanitizedData.kelompokId ?? existing.kelompokId,
				keteranganId: sanitizedData.keteranganId ?? existing.keteranganId,
				rkaSubGiatDanaId: sanitizedData.rkaSubGiatDanaId ?? existing.rkaSubGiatDanaId,
				standarHargaId: mergedStandarHargaId,
				hargaSatuan: sanitizedData.hargaSatuan ?? existing.hargaSatuan,
				pajak: sanitizedData.pajak !== undefined ? sanitizedData.pajak : existing.pajak,
				vol1: sanitizedData.vol1 !== undefined ? sanitizedData.vol1 : existing.vol1,
				vol2: sanitizedData.vol2 !== undefined ? sanitizedData.vol2 : existing.vol2,
				vol3: sanitizedData.vol3 !== undefined ? sanitizedData.vol3 : existing.vol3,
				vol4: sanitizedData.vol4 !== undefined ? sanitizedData.vol4 : existing.vol4,
				sat1: sanitizedData.sat1 !== undefined ? sanitizedData.sat1 : existing.sat1,
				sat2: sanitizedData.sat2 !== undefined ? sanitizedData.sat2 : existing.sat2,
				sat3: sanitizedData.sat3 !== undefined ? sanitizedData.sat3 : existing.sat3,
				sat4: sanitizedData.sat4 !== undefined ? sanitizedData.sat4 : existing.sat4
			},
			checkRelations: {
				akun: akunChanged || jenisBlChanged,
				kelompok:
					sanitizedData.kelompokId !== undefined && sanitizedData.kelompokId !== existing.kelompokId,
				keterangan:
					sanitizedData.keteranganId !== undefined &&
					sanitizedData.keteranganId !== existing.keteranganId,
				dana:
					sanitizedData.rkaSubGiatDanaId !== undefined &&
					sanitizedData.rkaSubGiatDanaId !== existing.rkaSubGiatDanaId,
				standarHarga:
					standarHargaChanged || akunChanged || jenisBlChanged || sanitizedData.hargaSatuan !== undefined
			},
			allowZeroVolume: isPerubahanMurniItem
		});

		return await updateRkaSubGiatRinci({
			id,
			data: { ...sanitizedData, ...resolved, updatedBy: session.userId },
			client: tx
		});
	});
};

export const removeRkaSubGiatRinci = async (id: string) => {
	return await db.transaction(async (tx) => {
		const statusCheck = await ensureRkaSubGiatRinciNotLocked(id, tx, 'remove');

		const hasMurniData = (statusCheck.totalHargaMurni ?? 0) > 0 || (statusCheck.volumeMurni ?? 0) > 0;
		if (statusCheck.isPerubahan === 1 && hasMurniData) {
			throw new AppError({
				statusCode: 422,
				errorCode: 'RINCIAN_MURNI_CANNOT_BE_DELETED',
				message:
					'Rincian belanja dari anggaran murni tidak dapat dihapus pada jadwal perubahan. Ubah volume menjadi 0 untuk menolkan.'
			});
		}

		await deleteRkaSubGiatRinci({ id, client: tx });
		return { deleted: true };
	});
};
