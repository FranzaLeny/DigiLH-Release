import type { DbTransaction } from '@core/lib/db';
import { AppError } from '@core/utils/error';

import {
	isStandarHargaJenisBl,
	JENIS_BL_AKUN_FILTER_MAP,
	type JenisBl
} from './rka-sub-kegiatan-rinci.constants';
import {
	findAkunForRinci,
	findKelompokByIdForRinci,
	findKeteranganByIdForRinci,
	findRkaSubGiatDanaByIdForRinci,
	findStandarHargaWithAkunCheck
} from './rka-sub-kegiatan-rinci.repository';

export interface ComputeVolumeAndTotalsParams {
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
}

export const computeVolumeAndTotals = (params: ComputeVolumeAndTotalsParams) => {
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

export interface ResolveRinciPayloadParams {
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

export const resolveAndValidateRinciPayload = async (params: ResolveRinciPayloadParams) => {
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
