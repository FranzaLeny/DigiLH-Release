import { isBefore } from 'date-fns';

import type { RkaSubGiat } from '@/features/perencanaan/rka-sub-kegiatan/types';
import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH_KELOMPOK,
	API_PATH_KETERANGAN,
	API_PATH_RINCI,
	INITIAL_DEFAULT_VALUES,
	OBJEK_BELANJA_MAP,
	type RkaSubGiatRinciAction
} from './constants';
import type { RkaSubGiatRinciFormInput } from './schema';
import type {
	GetRkaSubGiatRinciKelParams,
	GetRkaSubGiatRinciKetParams,
	GetRkaSubGiatRinciListParams,
	JenisBl,
	ObjekBelanjaConfig,
	RincianLockState,
	RincianMetrics,
	RkaSubGiatRinciCreateInput,
	RkaSubGiatRinciDetail,
	RkaSubGiatRinciKelCreateInput,
	RkaSubGiatRinciKelRow,
	RkaSubGiatRinciKelUpdateInput,
	RkaSubGiatRinciKetCreateInput,
	RkaSubGiatRinciKetRow,
	RkaSubGiatRinciKetUpdateInput,
	RkaSubGiatRinciListResponse,
	RkaSubGiatRinciRow,
	RkaSubGiatRinciTreeRow,
	RkaSubGiatRinciUpdateInput
} from './types';

// --- API Calls: Rincian ---

export const getRkaSubGiatRinciList = async (
	params: GetRkaSubGiatRinciListParams,
	signal?: AbortSignal
) => {
	return await apiGet<RkaSubGiatRinciListResponse>(API_PATH_RINCI, { signal, params });
};

export const getRkaSubGiatRinciDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<RkaSubGiatRinciDetail>(`${API_PATH_RINCI}/${id}`, { signal });
};

export const createRkaSubGiatRinci = async (data: RkaSubGiatRinciCreateInput) => {
	return await apiPost<RkaSubGiatRinciRow>(API_PATH_RINCI, data);
};

export const updateRkaSubGiatRinci = async (id: string, data: RkaSubGiatRinciUpdateInput) => {
	return await apiPatch<RkaSubGiatRinciRow>(`${API_PATH_RINCI}/${id}`, data);
};

export const deleteRkaSubGiatRinci = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH_RINCI}/${id}`);
};

// --- API Calls: Kelompok ---

export const getRkaSubGiatRinciKelList = async (
	params: GetRkaSubGiatRinciKelParams,
	signal?: AbortSignal
) => {
	return await apiGet<{ items: RkaSubGiatRinciKelRow[] }>(API_PATH_KELOMPOK, { signal, params });
};

export const createRkaSubGiatRinciKel = async (data: RkaSubGiatRinciKelCreateInput) => {
	return await apiPost<RkaSubGiatRinciKelRow>(API_PATH_KELOMPOK, data);
};

export const updateRkaSubGiatRinciKel = async (id: string, data: RkaSubGiatRinciKelUpdateInput) => {
	return await apiPatch<RkaSubGiatRinciKelRow>(`${API_PATH_KELOMPOK}/${id}`, data);
};

export const deleteRkaSubGiatRinciKel = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH_KELOMPOK}/${id}`);
};

// --- API Calls: Keterangan ---

export const getRkaSubGiatRinciKetList = async (
	params: GetRkaSubGiatRinciKetParams,
	signal?: AbortSignal
) => {
	return await apiGet<{ items: RkaSubGiatRinciKetRow[] }>(API_PATH_KETERANGAN, { signal, params });
};

export const createRkaSubGiatRinciKet = async (data: RkaSubGiatRinciKetCreateInput) => {
	return await apiPost<RkaSubGiatRinciKetRow>(API_PATH_KETERANGAN, data);
};

export const updateRkaSubGiatRinciKet = async (id: string, data: RkaSubGiatRinciKetUpdateInput) => {
	return await apiPatch<RkaSubGiatRinciKetRow>(`${API_PATH_KETERANGAN}/${id}`, data);
};

export const deleteRkaSubGiatRinciKet = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH_KETERANGAN}/${id}`);
};

// --- Pure Domain Helpers ---

export const normalizeJenisBl = (value?: string | null): string => {
	if (!value) return '';
	const trimmed = value.trim().toUpperCase();
	if (trimmed === 'BARANG_JASA') return 'BARJAS-MODAL';
	return trimmed;
};

export const getObjekBelanjaConfig = (jenisBl?: string | null): ObjekBelanjaConfig | null => {
	const normalized = normalizeJenisBl(jenisBl);
	if (!normalized || !(normalized in OBJEK_BELANJA_MAP)) return null;
	return OBJEK_BELANJA_MAP[normalized as JenisBl];
};

export const hasRincianMurniData = (
	item?: Pick<RkaSubGiatRinciRow, 'totalHargaMurni' | 'volumeMurni'> | null
): boolean => {
	if (!item) return false;
	return (item.totalHargaMurni ?? 0) > 0 || (item.volumeMurni ?? 0) > 0;
};

export const getRkaSubGiatRinciLockState = (subGiat?: RkaSubGiat | null): RincianLockState => {
	if (!subGiat) {
		return { isLocked: true, reasonCode: null, reasonMessage: null };
	}

	const jadwal = subGiat.rkaJadwal;
	if (jadwal) {
		if (jadwal.status === STATUS.LOCKED) {
			return {
				isLocked: true,
				reasonCode: 'JADWAL_LOCKED',
				reasonMessage: 'Jadwal anggaran sudah dikunci.'
			};
		}
		if (jadwal.status !== STATUS.ACTIVE) {
			return {
				isLocked: true,
				reasonCode: 'JADWAL_NOT_ACTIVE',
				reasonMessage: 'Jadwal anggaran tidak dalam status aktif.'
			};
		}
		if (jadwal.waktuSelesai && isBefore(new Date(jadwal.waktuSelesai), new Date())) {
			return {
				isLocked: true,
				reasonCode: 'JADWAL_EXPIRED',
				reasonMessage: 'Jadwal anggaran sudah melewati batas waktu.'
			};
		}
	}

	if (subGiat.kunciBl === 1) {
		return {
			isLocked: true,
			reasonCode: 'RKA_SUB_KEGIATAN_LOCKED',
			reasonMessage: 'RKA Sub Kegiatan sudah dikunci.'
		};
	}

	if (subGiat.kunciBlRinci === 1) {
		return {
			isLocked: true,
			reasonCode: 'RKA_SUB_KEGIATAN_RINCI_LOCKED',
			reasonMessage: 'Rincian belanja RKA Sub Kegiatan sudah dikunci.'
		};
	}

	return { isLocked: false, reasonCode: null, reasonMessage: null };
};

export const getRkaSubGiatRinciActions = (args: {
	subGiat?: RkaSubGiat | null;
	item?: Pick<RkaSubGiatRinciRow, 'totalHargaMurni' | 'volumeMurni'> | null;
	userRole?: string | null;
}): Set<RkaSubGiatRinciAction> => {
	const { subGiat, item, userRole } = args;
	if (!userRole) return new Set();

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set<RkaSubGiatRinciAction>(ACTIONS);

	const lockState = getRkaSubGiatRinciLockState(subGiat);
	if (lockState.isLocked) {
		actions.delete('create');
		actions.delete('edit');
		actions.delete('delete');
	}

	const isPerubahan = subGiat?.rkaJadwal?.isPerubahan === 1;
	if (isPerubahan && hasRincianMurniData(item)) {
		actions.delete('delete');
	}

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as RkaSubGiatRinciAction);
		}
	}

	return actions;
};

export const calculateRincianMetrics = (params: {
	vol1?: number | null;
	vol2?: number | null;
	vol3?: number | null;
	vol4?: number | null;
	sat1?: string | null;
	sat2?: string | null;
	sat3?: string | null;
	sat4?: string | null;
	hargaSatuan?: number | null;
	hasPajak?: boolean;
	isPajak?: boolean;
	pajak?: number | null;
}): RincianMetrics => {
	const vol1 = Number(params.vol1) || 0;
	const sat1 = params.sat1?.trim() || '';
	const hargaSatuan = Number(params.hargaSatuan) || 0;

	if (vol1 === 0) {
		return {
			volume: 0,
			koefisien: sat1 ? `0 ${sat1}` : '0',
			subtotal: 0,
			nilaiPajak: 0,
			totalHarga: 0
		};
	}

	const pairs: Array<{ vol: number; sat: string }> = [];
	if (vol1 > 0 && sat1) pairs.push({ vol: vol1, sat: sat1 });

	const extraPairs: Array<[number | null | undefined, string | null | undefined]> = [
		[params.vol2, params.sat2],
		[params.vol3, params.sat3],
		[params.vol4, params.sat4]
	];
	for (const [v, s] of extraPairs) {
		const numV = Number(v) || 0;
		const cleanS = s?.trim() || '';
		if (numV > 0 && cleanS) {
			pairs.push({ vol: numV, sat: cleanS });
		}
	}

	const volume = pairs.length > 0 ? pairs.reduce((acc, p) => acc * p.vol, 1) : 0;
	const koefisien = pairs.map((p) => `${p.vol} ${p.sat}`).join(' x ');
	const subtotal = volume * hargaSatuan;
	const effectivePajak = params.hasPajak && params.isPajak ? Number(params.pajak) || 0 : 0;
	const nilaiPajak = (subtotal * effectivePajak) / 100;
	const totalHarga = Math.round(subtotal + nilaiPajak);

	return { volume, koefisien, subtotal, nilaiPajak, totalHarga };
};

export const getDefaultRincianFormValues = (
	detail?: RkaSubGiatRinciDetail | null
): RkaSubGiatRinciFormInput => {
	if (!detail) {
		return { ...INITIAL_DEFAULT_VALUES };
	}

	const normalizedJenisBl = normalizeJenisBl(detail.jenisBl);
	const hasPajakValue = (detail.pajak ?? 0) > 0;

	return {
		jenisBl: normalizedJenisBl,
		akunId: detail.akunId,
		kelompokId: detail.kelompokId,
		keteranganId: detail.keteranganId,
		rkaSubGiatDanaId: detail.rkaSubGiatDanaId,
		tipeStandarHarga: detail.standarHarga?.tipeStandarHarga || 'SSH',
		standarHargaId: detail.standarHargaId || null,
		hargaSatuan: detail.hargaSatuan ?? 0,
		isPajak: hasPajakValue,
		pajak: detail.pajak ?? 0,
		lokusAkunTeks: detail.lokusAkunTeks || '',
		vol1: detail.vol1 ?? 1,
		sat1: detail.sat1 || '',
		vol2: detail.vol2 ?? 0,
		sat2: detail.sat2 || '',
		vol3: detail.vol3 ?? 0,
		sat3: detail.sat3 || '',
		vol4: detail.vol4 ?? 0,
		sat4: detail.sat4 || ''
	};
};

export const toRincianCreatePayload = (
	rkaSubGiatId: string,
	values: RkaSubGiatRinciFormInput
): RkaSubGiatRinciCreateInput => {
	const config = getObjekBelanjaConfig(values.jenisBl);
	const requiresSh = config?.requiresStandarHarga ?? false;
	const hasPajak = config?.hasPajak ?? false;

	return {
		rkaSubGiatId,
		jenisBl: normalizeJenisBl(values.jenisBl) as JenisBl,
		akunId: values.akunId,
		kelompokId: values.kelompokId,
		keteranganId: values.keteranganId,
		rkaSubGiatDanaId: values.rkaSubGiatDanaId,
		sipdDanaId: values.sipdDanaId,
		sipdAkunId: values.sipdAkunId,
		sipdStandarHargaId: values.sipdStandarHargaId,
		standarHargaId: requiresSh ? values.standarHargaId || null : null,
		hargaSatuan: Number(values.hargaSatuan) || 0,
		pajak: hasPajak && values.isPajak ? Number(values.pajak) || 0 : 0,
		lokusAkunTeks: config?.hasLokus && values.lokusAkunTeks ? values.lokusAkunTeks.trim() : null,
		vol1: Number(values.vol1) || 0,
		sat1: (values.sat1 || '').trim(),
		vol2: values.vol2 && values.vol2 > 0 ? Number(values.vol2) : null,
		sat2: values.vol2 && values.vol2 > 0 && values.sat2 ? values.sat2.trim() : null,
		vol3: values.vol3 && values.vol3 > 0 ? Number(values.vol3) : null,
		sat3: values.vol3 && values.vol3 > 0 && values.sat3 ? values.sat3.trim() : null,
		vol4: values.vol4 && values.vol4 > 0 ? Number(values.vol4) : null,
		sat4: values.vol4 && values.vol4 > 0 && values.sat4 ? values.sat4.trim() : null
	};
};

export const toRincianUpdatePayload = (
	values: RkaSubGiatRinciFormInput,
	options?: { onlyVolumeAndSatuan?: boolean }
): RkaSubGiatRinciUpdateInput => {
	const base = toRincianCreatePayload('', values);
	if (options?.onlyVolumeAndSatuan) {
		return {
			rkaSubGiatDanaId: base.rkaSubGiatDanaId,
			keteranganId: base.keteranganId,
			kelompokId: base.kelompokId,
			sipdDanaId: base.sipdDanaId,

			vol1: base.vol1,
			sat1: base.sat1,
			vol2: base.vol2,
			sat2: base.sat2,
			vol3: base.vol3,
			sat3: base.sat3,
			vol4: base.vol4,
			sat4: base.sat4
		};
	}
	const { rkaSubGiatId: _r, ...rest } = base;
	return rest;
};

const matchesQuery = (row: RkaSubGiatRinciTreeRow, q: string): boolean => {
	return [
		row.kode,
		row.uraian,
		row.namaDana,
		row.spek,
		row.lokusAkunTeks,
		row.koefisien,
		row.satuan
	].some((val) => Boolean(val?.toLowerCase().includes(q)));
};

export const filterRincianTreeRows = (
	rows: RkaSubGiatRinciTreeRow[],
	search: string
): RkaSubGiatRinciTreeRow[] => {
	const q = search.trim().toLowerCase();
	if (!q) return rows;

	const ancestorStack = new Map<number, RkaSubGiatRinciTreeRow>();
	const emittedIds = new Set<string>();
	const result: RkaSubGiatRinciTreeRow[] = [];
	let summaryTemplate: RkaSubGiatRinciTreeRow | null = null;
	let grandTotal = 0;
	let grandTotalMurni = 0;

	for (const row of rows) {
		if (row.group === 10) {
			summaryTemplate = row;
			continue;
		}
		if (row.group >= 1 && row.group <= 8) {
			ancestorStack.set(row.group, { ...row, totalHarga: 0, totalHargaMurni: 0, selisih: 0 });
			for (let g = row.group + 1; g <= 8; g++) {
				ancestorStack.delete(g);
			}
			continue;
		}
		if (row.group === 9) {
			const ancestors = Array.from(ancestorStack.entries())
				.sort(([a], [b]) => a - b)
				.map(([, node]) => node);

			const isMatch = matchesQuery(row, q) || ancestors.some((a) => matchesQuery(a, q));
			if (!isMatch) continue;

			for (const anc of ancestors) {
				const key = `${anc.group}_${anc.id}`;
				if (!emittedIds.has(key)) {
					emittedIds.add(key);
					result.push(anc);
				}
				anc.totalHarga += row.totalHarga || 0;
				anc.totalHargaMurni += row.totalHargaMurni || 0;
				anc.selisih = anc.totalHarga - anc.totalHargaMurni;
			}
			result.push(row);
			grandTotal += row.totalHarga || 0;
			grandTotalMurni += row.totalHargaMurni || 0;
		}
	}

	if (result.length > 0 && summaryTemplate) {
		result.push({
			...summaryTemplate,
			totalHarga: grandTotal,
			totalHargaMurni: grandTotalMurni,
			selisih: grandTotal - grandTotalMurni
		});
	}

	return result;
};
