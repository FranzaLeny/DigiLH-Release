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

import {
	isStandarHargaJenisBl,
	JENIS_BL_AKUN_FILTER_MAP,
	type JenisBl
} from './rka-sub-kegiatan-rinci.constants';
import type {
	RkaSubGiatRinciCreateInput,
	RkaSubGiatRinciInsert,
	RkaSubGiatRinciUpdateInput
} from './rka-sub-kegiatan-rinci.model';
import {
	deleteRkaSubGiatRinci,
	type FindManyRkaSubGiatRinciOptions,
	findAkunForRinci,
	findKelompokByIdForRinci,
	findKeteranganByIdForRinci,
	findManyRkaSubGiatRinci,
	findRkaRinciForModify,
	findRkaRinciSubGiatJadwalStatus,
	findRkaSubGiatContextForRinciList,
	findRkaSubGiatDanaByIdForRinci,
	findRkaSubGiatRinciById,
	findStandarHargaWithAkunCheck,
	insertRkaSubGiatRinci,
	updateRkaSubGiatRinci
} from './rka-sub-kegiatan-rinci.repository';
import {
	appendJumlahSubKegiatanRow,
	buildAkunHierarchyTree,
	calculateBottomUpTotals,
	flattenAkunHierarchy
} from './rka-sub-kegiatan-rinci.tree';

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

const computeVolumeAndTotals = (params: {
	vol1: number | null | undefined;
	vol2: number | null | undefined;
	vol3: number | null | undefined;
	vol4: number | null | undefined;
	sat1: string | null | undefined;
	sat2: string | null | undefined;
	sat3: string | null | undefined;
	sat4: string | null | undefined;
	hargaSatuan: number;
	pajak: number;
	allowZeroVolume: boolean;
}) => {
	const { vol1, vol2, vol3, vol4, sat1, sat2, sat3, sat4, hargaSatuan, pajak, allowZeroVolume } =
		params;

	if (vol1 === 0) {
		if (!allowZeroVolume) {
			throw new AppError({
				statusCode: 422,
				errorCode: 'VOLUME_REQUIRED',
				message: 'Volume 1 harus lebih dari 0.'
			});
		}
		return {
			vol1: 0,
			vol2: null,
			vol3: null,
			vol4: null,
			sat1: sat1?.trim() || null,
			sat2: null,
			sat3: null,
			sat4: null,
			volume: 0,
			koefisien: sat1?.trim() ? `0 ${sat1.trim()}` : '0',
			totalHarga: 0
		};
	}

	if (!vol1 || vol1 <= 0) {
		throw new AppError({
			statusCode: 422,
			errorCode: 'VOLUME_REQUIRED',
			message: 'Volume 1 harus lebih dari 0.'
		});
	}

	const cleanSat1 = sat1?.trim();
	if (!cleanSat1) {
		throw new AppError({
			statusCode: 422,
			errorCode: 'SATUAN_REQUIRED',
			message: 'Satuan 1 harus diisi.'
		});
	}

	const normalizePair = (
		vol: number | null | undefined,
		sat: string | null | undefined
	): [number | null, string | null] => {
		const cleanSat = sat?.trim() || null;
		if (vol === null || vol === undefined || vol <= 0 || !cleanSat) return [null, null];
		return [vol, cleanSat];
	};

	const [nVol2, nSat2] = normalizePair(vol2, sat2);
	const [nVol3, nSat3] = normalizePair(vol3, sat3);
	const [nVol4, nSat4] = normalizePair(vol4, sat4);

	const activePairs: Array<[number, string]> = [[vol1, cleanSat1]];
	if (nVol2 !== null && nSat2) activePairs.push([nVol2, nSat2]);
	if (nVol3 !== null && nSat3) activePairs.push([nVol3, nSat3]);
	if (nVol4 !== null && nSat4) activePairs.push([nVol4, nSat4]);

	const volume = activePairs.reduce((acc, [v]) => acc * v, 1);
	const koefisien = activePairs.map(([v, s]) => `${v} ${s}`).join(' x ');
	const subtotal = volume * hargaSatuan;
	const totalHarga = Math.round(subtotal + (subtotal * pajak) / 100);

	return {
		vol1,
		vol2: nVol2,
		vol3: nVol3,
		vol4: nVol4,
		sat1: cleanSat1,
		sat2: nSat2,
		sat3: nSat3,
		sat4: nSat4,
		volume,
		koefisien,
		totalHarga
	};
};

interface ResolveRinciPayloadParams {
	client: DbTransaction;
	subGiat: { id: string; rkaSubGiatAktifId: string; tahun: number };
	merged: {
		jenisBl: JenisBl;
		akunId?: string | null;
		kelompokId?: string | null;
		keteranganId?: string | null;
		rkaSubGiatDanaId?: string | null;
		standarHargaId?: string | null;
		hargaSatuan: number;
		pajak?: number | null;
		vol1?: number | null;
		vol2?: number | null;
		vol3?: number | null;
		vol4?: number | null;
		sat1?: string | null;
		sat2?: string | null;
		sat3?: string | null;
		sat4?: string | null;
	};
	checkRelations: {
		akun: boolean;
		kelompok: boolean;
		keterangan: boolean;
		dana: boolean;
		standarHarga: boolean;
	};
	allowZeroVolume: boolean;
}

const resolveAndValidateRinciPayload = async (params: ResolveRinciPayloadParams) => {
	const { client, subGiat, merged, checkRelations, allowZeroVolume } = params;
	const jenisBl: JenisBl = merged.jenisBl;

	let kodeAkun: string | undefined;
	if (checkRelations.akun) {
		if (!merged.akunId) {
			throw new AppError({
				statusCode: 422,
				errorCode: 'INVALID_RELATION',
				message: 'Akun belanja wajib dipilih.'
			});
		}
		const akunResult = await findAkunForRinci({
			akunId: merged.akunId,
			tahun: subGiat.tahun,
			client
		});
		if (!akunResult) {
			throw new AppError({
				statusCode: 404,
				errorCode: 'DATA_NOT_FOUND',
				message: 'Data akun belanja tidak ditemukan.'
			});
		}
		const { akun: akunRow, tahunMatch } = akunResult;
		const filterRule = JENIS_BL_AKUN_FILTER_MAP[jenisBl];
		const matchesJenisBl = akunRow[filterRule.column] === filterRule.value;

		if (akunRow.setInput !== 1 || akunRow.isLocked !== 0 || tahunMatch === null || !matchesJenisBl) {
			throw new AppError({
				statusCode: 422,
				errorCode: 'AKUN_INVALID_FOR_JENIS_BL',
				message: 'Akun belanja tidak aktif atau tidak sesuai dengan objek belanja yang dipilih.'
			});
		}
		kodeAkun = akunRow.kodeAkun;
	}

	if (checkRelations.kelompok) {
		const kel = await findKelompokByIdForRinci({ id: merged.kelompokId, client });
		if (!kel) {
			throw new AppError({
				statusCode: 404,
				errorCode: 'DATA_NOT_FOUND',
				message: 'Data kelompok rincian tidak ditemukan.'
			});
		}
		if (kel.rkaSubGiatAktifId !== subGiat.rkaSubGiatAktifId) {
			throw new AppError({
				statusCode: 422,
				errorCode: 'INVALID_RELATION',
				message: 'Kelompok rincian bukan milik sub kegiatan ini.'
			});
		}
	}

	if (checkRelations.keterangan) {
		const ket = await findKeteranganByIdForRinci({ id: merged.keteranganId, client });
		if (!ket) {
			throw new AppError({
				statusCode: 404,
				errorCode: 'DATA_NOT_FOUND',
				message: 'Data keterangan rincian tidak ditemukan.'
			});
		}
		if (ket.rkaSubGiatAktifId !== subGiat.rkaSubGiatAktifId) {
			throw new AppError({
				statusCode: 422,
				errorCode: 'INVALID_RELATION',
				message: 'Keterangan rincian bukan milik sub kegiatan ini.'
			});
		}
	}

	if (checkRelations.dana) {
		const dana = await findRkaSubGiatDanaByIdForRinci({ id: merged.rkaSubGiatDanaId, client });
		if (!dana) {
			throw new AppError({
				statusCode: 404,
				errorCode: 'DATA_NOT_FOUND',
				message: 'Data sumber dana sub kegiatan tidak ditemukan.'
			});
		}
		if (dana.rkaSubGiatId !== subGiat.id) {
			throw new AppError({
				statusCode: 422,
				errorCode: 'INVALID_RELATION',
				message: 'Sumber dana bukan milik sub kegiatan ini.'
			});
		}
	}

	let hargaSatuan = merged.hargaSatuan;
	let pajak = merged.pajak ?? 0;
	let standarHargaId = merged.standarHargaId ?? null;
	let kodeStandarHarga: string | null | undefined;
	let namaStandarHarga: string | null | undefined;
	let spek: string | null | undefined;
	let sshLocked = 0;

	if (isStandarHargaJenisBl(jenisBl)) {
		if (!standarHargaId) {
			throw new AppError({
				statusCode: 422,
				errorCode: 'STANDAR_HARGA_REQUIRED',
				message: 'Komponen standar harga wajib dipilih untuk objek belanja ini.'
			});
		}

		if (checkRelations.standarHarga) {
			if (!merged.akunId) {
				throw new AppError({
					statusCode: 422,
					errorCode: 'INVALID_RELATION',
					message: 'Akun belanja wajib dipilih sebelum memilih standar harga.'
				});
			}
			const shResult = await findStandarHargaWithAkunCheck({
				standarHargaId,
				akunId: merged.akunId,
				client
			});
			if (!shResult) {
				throw new AppError({
					statusCode: 404,
					errorCode: 'DATA_NOT_FOUND',
					message: 'Data master standar harga tidak ditemukan.'
				});
			}
			const { standarHarga: sh, mappedAkunId } = shResult;

			if (sh.tahun !== subGiat.tahun) {
				throw new AppError({
					statusCode: 422,
					errorCode: 'STANDAR_HARGA_TAHUN_MISMATCH',
					message: 'Tahun standar harga tidak sesuai dengan tahun jadwal anggaran.'
				});
			}
			if (sh.status <= 0) {
				throw new AppError({
					statusCode: 422,
					errorCode: 'STANDAR_HARGA_INACTIVE',
					message: 'Standar harga yang dipilih tidak aktif atau masih berstatus draf.'
				});
			}
			if (!mappedAkunId) {
				throw new AppError({
					statusCode: 422,
					errorCode: 'STANDAR_HARGA_AKUN_MISMATCH',
					message: 'Komponen standar harga tidak terpetakan pada rekening/akun belanja yang dipilih.'
				});
			}

			hargaSatuan = sh.harga;
			kodeStandarHarga = sh.kodeStandarHarga;
			namaStandarHarga = sh.namaStandarHarga;
			spek = sh.spek ?? null;
		}
		sshLocked = 1;
	} else {
		if ((merged.vol1 ?? 0) > 0 && hargaSatuan <= 0) {
			throw new AppError({
				statusCode: 422,
				errorCode: 'INVALID_HARGA_SATUAN',
				message: 'Harga satuan harus lebih dari 0.'
			});
		}
		standarHargaId = null;
		kodeStandarHarga = null;
		namaStandarHarga = null;
		spek = null;
		sshLocked = 0;
		pajak = 0;
	}

	const computed = computeVolumeAndTotals({
		vol1: merged.vol1,
		vol2: merged.vol2,
		vol3: merged.vol3,
		vol4: merged.vol4,
		sat1: merged.sat1,
		sat2: merged.sat2,
		sat3: merged.sat3,
		sat4: merged.sat4,
		hargaSatuan,
		pajak,
		allowZeroVolume
	});

	return {
		jenisBl,
		...(kodeAkun !== undefined ? { kodeAkun } : {}),
		standarHargaId,
		...(kodeStandarHarga !== undefined ? { kodeStandarHarga } : {}),
		...(namaStandarHarga !== undefined ? { namaStandarHarga } : {}),
		...(spek !== undefined ? { spek } : {}),
		hargaSatuan,
		pajak,
		sshLocked,
		...computed
	};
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
