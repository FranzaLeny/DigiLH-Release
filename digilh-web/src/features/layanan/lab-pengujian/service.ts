import type { JenisRumusBakuMutu } from '@/features/layanan/lab-parameter/types';
import { getPermissions } from '@/features/sistem/auth/service';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import { parseNumberFormat, parseRange } from '@/shared/utils/number';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type LabPengujianAction
} from './constants';
import type {
	GetLabPengujianParams,
	LabPengujianCreateInput,
	LabPengujianDetailData,
	LabPengujianRow,
	LabPengujianUpdateInput,
	ParameterLookupItem,
	PermohonanLookupItem,
	StatusMutuPij,
	TitikPantauLookupItem
} from './types';

export const getPengujianList = async (params?: GetLabPengujianParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<LabPengujianRow>>(API_PATH, { signal, params });
};

export const getPengujianDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<LabPengujianDetailData>(`${API_PATH}/${id}`, { signal });
};

export const createPengujian = async (data: LabPengujianCreateInput) => {
	return await apiPost<LabPengujianDetailData>(API_PATH, data);
};

export const updatePengujian = async (id: string, data: LabPengujianUpdateInput) => {
	return await apiPatch<LabPengujianDetailData>(`${API_PATH}/${id}`, data);
};

export const assignPengujianRegisterNumber = async (id: string) => {
	return await apiPost<LabPengujianDetailData>(`${API_PATH}/${id}/register-number`);
};

export const revokePengujianRegisterNumber = async (id: string) => {
	return await apiDelete<LabPengujianDetailData>(`${API_PATH}/${id}/register-number`);
};

export const deletePengujian = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const getParameterLookupList = async (
	params?: { search?: string; status?: number; limit?: number },
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<ParameterLookupItem>>('/layanan/lab/parameter', {
		signal,
		params: { limit: 100, status: 10, ...params }
	});
};

export const getTitikPantauLookupList = async (
	params?: { search?: string; status?: number; limit?: number },
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<TitikPantauLookupItem>>('/layanan/lab/titik-pantau', {
		signal,
		params: { limit: 100, status: 10, ...params }
	});
};

export const getPermohonanLookupList = async (
	params?: { search?: string; status?: number; limit?: number },
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<PermohonanLookupItem>>('/layanan/lab/permohonan', {
		signal,
		params: { limit: 100, ...params }
	});
};

export const getPengujianActions = (props: {
	status?: number | null;
	userRole?: string | null;
}): Set<LabPengujianAction> => {
	const { status, userRole } = props;
	if (!userRole) return new Set<LabPengujianAction>();

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set<LabPengujianAction>(ACTIONS);

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as LabPengujianAction);
		}
	}

	const disabled =
		typeof status === 'number'
			? (DISABLED_ACTIONS[status] ?? [])
			: Object.values(DISABLED_ACTIONS).flat();
	for (const action of disabled) {
		if (action) actions.delete(action);
	}

	return actions;
};

// --- Pij Calculation Engine (Kepmen LH 115/2003) ---
const DO_SATURATION_CIM = 7.5;
const LOG_CONSTANT_P = 5.0;

export const evaluateSingleParameter = (input: {
	hasil?: string | null;
	bakuMutu?: string | null;
	jenisRumus?: JenisRumusBakuMutu | null;
}) => {
	const ci = parseNumberFormat(input.hasil)?.value ?? null;
	const jenisRumus = input.jenisRumus ?? 'linear';
	const rawBakuMutu = input.bakuMutu?.trim() ?? '';

	if (jenisRumus === 'none' || ci === null || !rawBakuMutu) {
		return { rasioCiLij: null, rasioCiLijBaru: null, evaluasiParameter: null };
	}

	let rawRatio = 0;
	if (jenisRumus === 'do') {
		const standard = parseNumberFormat(rawBakuMutu)?.value ?? null;
		if (standard === null) {
			return { rasioCiLij: null, rasioCiLijBaru: null, evaluasiParameter: null };
		}

		if (DO_SATURATION_CIM - ci < 0) {
			rawRatio = 0.0;
		} else if (DO_SATURATION_CIM - standard !== 0) {
			rawRatio = (DO_SATURATION_CIM - ci) / (DO_SATURATION_CIM - standard);
		}
	} else if (jenisRumus === 'range') {
		const range = parseRange(rawBakuMutu);
		if (!range) {
			return { rasioCiLij: null, rasioCiLijBaru: null, evaluasiParameter: null };
		}

		const { minValue: min, maxValue: max } = range;
		const idealCim = Number(((min + max) / 2).toFixed(4));

		if (ci < idealCim) {
			rawRatio = idealCim - min !== 0 ? (idealCim - ci) / (idealCim - min) : 0;
		} else if (ci === idealCim) {
			rawRatio = 0.0;
		} else {
			rawRatio = max - idealCim !== 0 ? (ci - idealCim) / (max - idealCim) : 0;
		}
	} else {
		const standard = parseNumberFormat(rawBakuMutu)?.value ?? null;
		if (standard === null) {
			return { rasioCiLij: null, rasioCiLijBaru: null, evaluasiParameter: null };
		}
		rawRatio = standard > 0 ? ci / standard : 0;
	}

	if (rawRatio < 0) rawRatio = 0;

	let normalizedRatio = rawRatio;
	if (rawRatio > 1.0) {
		normalizedRatio = 1.0 + LOG_CONSTANT_P * Math.log10(rawRatio);
	}

	const evaluasiParameter: 'MEMENUHI' | 'TIDAK_MEMENUHI' =
		rawRatio <= 1.0 ? 'MEMENUHI' : 'TIDAK_MEMENUHI';

	return {
		rasioCiLij: Number(rawRatio.toFixed(6)),
		rasioCiLijBaru: Number(normalizedRatio.toFixed(6)),
		evaluasiParameter
	};
};

export const getStatusMutuFromSkorPij = (skorPij?: number | string | null): StatusMutuPij => {
	const score = Number(skorPij ?? 0);
	if (Number.isNaN(score) || score <= 1.0) return 'MEMENUHI';
	if (score <= 5.0) return 'CEMAR_RINGAN';
	if (score <= 10.0) return 'CEMAR_SEDANG';
	return 'CEMAR_BERAT';
};

export const calculateIndeksPencemaranPij = (
	detailList?: {
		hasil?: string | null;
		bakuMutu?: string | null;
		jenisRumus?: JenisRumusBakuMutu | null;
	}[]
) => {
	if (!detailList || detailList.length === 0) {
		return { skorPij: 0, statusMutuPij: 'MEMENUHI' as StatusMutuPij, evaluasiDetails: [] };
	}

	const evaluasiDetails = detailList.map(evaluateSingleParameter);

	const validNormalizedRatios = evaluasiDetails
		.map((d) => d.rasioCiLijBaru)
		.filter((r): r is number => r !== null && !Number.isNaN(r));

	if (validNormalizedRatios.length === 0) {
		return { skorPij: 0, statusMutuPij: 'MEMENUHI' as StatusMutuPij, evaluasiDetails };
	}

	const maxRatio = Math.max(...validNormalizedRatios);
	const sumRatio = validNormalizedRatios.reduce((acc, curr) => acc + curr, 0);
	const meanRatio = sumRatio / validNormalizedRatios.length;

	const pijSquare = (maxRatio * maxRatio + meanRatio * meanRatio) / 2.0;
	const skorPij = Number(Math.sqrt(pijSquare).toFixed(4));
	const statusMutuPij = getStatusMutuFromSkorPij(skorPij);

	return { skorPij, statusMutuPij, evaluasiDetails };
};

// Aliases for compatibility
export const createLabPengujian = createPengujian;
export const updateLabPengujian = updatePengujian;
export const deleteLabPengujian = deletePengujian;
export const getLabPengujianDetail = getPengujianDetail;
export const getLabPengujianList = getPengujianList;
