import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	INITIAL_DEFAULT_BAKU_MUTU_VALUES,
	INITIAL_DEFAULT_METODE_VALUES,
	INITIAL_DEFAULT_VALUES,
	type LabParameterAction
} from './constants';
import type {
	GetLabParameterParams,
	JenisRumusBakuMutu,
	LabBakuMutuCreateInput,
	LabBakuMutuRow,
	LabBakuMutuUpdateInput,
	LabMetodeParameterCreateInput,
	LabMetodeParameterItem,
	LabMetodeParameterUpdateInput,
	LabParameterCreateInput,
	LabParameterDetail,
	LabParameterListItem,
	LabParameterUpdateInput
} from './types';

export const getLabParameterList = async (params?: GetLabParameterParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<LabParameterListItem>>(API_PATH, { params, signal });
};

export const getLabParameterDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<LabParameterDetail>(`${API_PATH}/${id}`, { signal });
};

export const createLabParameter = async (payload: LabParameterCreateInput) => {
	return await apiPost<LabParameterDetail>(API_PATH, payload);
};

export const updateLabParameter = async (id: string, payload: LabParameterUpdateInput) => {
	return await apiPatch<LabParameterDetail>(`${API_PATH}/${id}`, payload);
};

export const deleteLabParameter = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const activateLabParameter = async (id: string) => {
	return await apiPatch<LabParameterDetail>(`${API_PATH}/${id}`, { status: STATUS.ACTIVE });
};

export const deactivateLabParameter = async (id: string) => {
	return await apiPatch<LabParameterDetail>(`${API_PATH}/${id}`, { status: STATUS.INACTIVE });
};

export const createLabMetodeParameter = async (
	parameterId: string,
	payload: LabMetodeParameterCreateInput
) => {
	return await apiPost<LabMetodeParameterItem>(`${API_PATH}/${parameterId}/metode`, payload);
};

export const updateLabMetodeParameter = async (
	parameterId: string,
	metodeId: string,
	payload: LabMetodeParameterUpdateInput
) => {
	return await apiPatch<LabMetodeParameterItem>(
		`${API_PATH}/${parameterId}/metode/${metodeId}`,
		payload
	);
};

export const deleteLabMetodeParameter = async (parameterId: string, metodeId: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${parameterId}/metode/${metodeId}`);
};

export const activateLabMetodeParameter = async (parameterId: string, metodeId: string) => {
	return await apiPatch<LabMetodeParameterItem>(`${API_PATH}/${parameterId}/metode/${metodeId}`, {
		status: STATUS.ACTIVE
	});
};

export const deactivateLabMetodeParameter = async (parameterId: string, metodeId: string) => {
	return await apiPatch<LabMetodeParameterItem>(`${API_PATH}/${parameterId}/metode/${metodeId}`, {
		status: STATUS.INACTIVE
	});
};

export const createLabBakuMutu = async (parameterId: string, payload: LabBakuMutuCreateInput) => {
	return await apiPost<LabBakuMutuRow>(`${API_PATH}/${parameterId}/baku-mutu`, payload);
};

export const updateLabBakuMutu = async (
	parameterId: string,
	bakuMutuId: string,
	payload: LabBakuMutuUpdateInput
) => {
	return await apiPatch<LabBakuMutuRow>(
		`${API_PATH}/${parameterId}/baku-mutu/${bakuMutuId}`,
		payload
	);
};

export const deleteLabBakuMutu = async (parameterId: string, bakuMutuId: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${parameterId}/baku-mutu/${bakuMutuId}`);
};

export const activateLabBakuMutu = async (parameterId: string, bakuMutuId: string) => {
	return await apiPatch<LabBakuMutuRow>(`${API_PATH}/${parameterId}/baku-mutu/${bakuMutuId}`, {
		status: STATUS.ACTIVE
	});
};

export const deactivateLabBakuMutu = async (parameterId: string, bakuMutuId: string) => {
	return await apiPatch<LabBakuMutuRow>(`${API_PATH}/${parameterId}/baku-mutu/${bakuMutuId}`, {
		status: STATUS.INACTIVE
	});
};

export const getLabParameterActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<LabParameterAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set(ACTIONS);

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as LabParameterAction);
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

export const getDefaultLabParameterValues = (
	data?: LabParameterDetail
): LabParameterCreateInput => {
	if (!data) return INITIAL_DEFAULT_VALUES;
	return {
		namaParameter: data.namaParameter,
		kelompok: data.kelompok,
		satuan: data.satuan,
		urutan: data.urutan ?? 0
	};
};

export const getDefaultLabMetodeValues = (
	parameterIdOrData?: string | LabMetodeParameterItem,
	data?: LabMetodeParameterItem
): LabMetodeParameterCreateInput => {
	const item =
		typeof parameterIdOrData === 'object' && parameterIdOrData !== null ? parameterIdOrData : data;
	if (!item) return INITIAL_DEFAULT_METODE_VALUES;
	return {
		namaMetode: item.namaMetode,
		biaya: item.biaya,
		dasarHukumBiaya: item.dasarHukumBiaya ?? '',
		instruksiKerjaDokumenId: item.instruksiKerjaDokumenId ?? null,
		keterangan: item.keterangan ?? ''
	};
};

export const getDefaultLabBakuMutuValues = (
	data?: Partial<LabBakuMutuRow>
): LabBakuMutuCreateInput => {
	if (!data) return INITIAL_DEFAULT_BAKU_MUTU_VALUES;

	return {
		nomorRegulasi: data.nomorRegulasi ?? INITIAL_DEFAULT_BAKU_MUTU_VALUES.nomorRegulasi,
		bakuMutu: data.bakuMutu ?? INITIAL_DEFAULT_BAKU_MUTU_VALUES.bakuMutu,
		jenisRumus: data.jenisRumus ?? INITIAL_DEFAULT_BAKU_MUTU_VALUES.jenisRumus,
		keterangan: data.keterangan ?? INITIAL_DEFAULT_BAKU_MUTU_VALUES.keterangan
	};
};

export const formatAmbangBatasBakuMutu = (row: {
	bakuMutu?: string | null;
	jenisRumus?: JenisRumusBakuMutu;
	satuan?: string | null;
	parameter?: { satuan?: string | null } | null;
}) => {
	const satuanVal = row.parameter?.satuan || row.satuan;
	const satuan = satuanVal && satuanVal !== '-' ? ` ${satuanVal}` : '';
	if (row.bakuMutu) {
		return `${row.bakuMutu}${satuan}`;
	}
	if (row.jenisRumus === 'none') {
		return 'Observasi (Tanpa Baku Mutu)';
	}
	return '-';
};
