import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type PenomoranAction
} from './constants';
import type {
	GetJenisNaskahParams,
	GetOnePenomoranParams,
	GetPenomoranParams,
	JenisNaskah,
	JenisNaskahCreateInput,
	JenisNaskahListItem,
	JenisNaskahRow,
	JenisNaskahUpdateInput,
	Penomoran,
	PenomoranCopyInput,
	PenomoranCreateInput,
	PenomoranListItem,
	PenomoranRow,
	PenomoranUpdateInput
} from './types';

export const getPenomoranList = async (params?: GetPenomoranParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<PenomoranListItem>>(`${API_PATH}`, { signal, params });
};

export const getJenisNaskahList = async (params?: GetJenisNaskahParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<JenisNaskahListItem>>(`${API_PATH}/jenis-naskah`, {
		signal,
		params
	});
};

export const getJenisNaskahDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<JenisNaskah>(`${API_PATH}/jenis-naskah/${id}`, { signal });
};

export const createJenisNaskah = async (data: JenisNaskahCreateInput) => {
	return await apiPost<JenisNaskahRow>(`${API_PATH}/jenis-naskah`, data);
};

export const updateJenisNaskah = async (id: string, data: JenisNaskahUpdateInput) => {
	return await apiPatch<JenisNaskahRow>(`${API_PATH}/jenis-naskah/${id}`, data);
};

export const deleteJenisNaskah = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/jenis-naskah/${id}`);
};

export const copyPenomoranToNextYear = async (data: PenomoranCopyInput) => {
	return await apiPost<{ items: PenomoranRow[] }>(`${API_PATH}/salin-tahun`, data);
};

export const getPenomoranDetail = async (
	id: string,
	params?: GetOnePenomoranParams,
	signal?: AbortSignal
) => {
	return await apiGet<Penomoran>(`${API_PATH}/${id}`, { signal, params });
};

export const createPenomoran = async (data: PenomoranCreateInput) => {
	return await apiPost<PenomoranRow>(`${API_PATH}`, data);
};

export const updatePenomoran = async (id: string, data: PenomoranUpdateInput) => {
	return await apiPatch<PenomoranRow>(`${API_PATH}/${id}`, data);
};

export const deactivatePenomoran = async (id: string) =>
	updatePenomoran(id, { status: STATUS.INACTIVE });

export const activatePenomoran = async (id: string) =>
	updatePenomoran(id, { status: STATUS.ACTIVE });

export const lockPenomoran = async (id: string) => updatePenomoran(id, { status: STATUS.LOCKED });

export const draftPenomoran = async (id: string) => updatePenomoran(id, { status: STATUS.DRAFT });

export const archivePenomoran = async (id: string) =>
	updatePenomoran(id, { status: STATUS.ARCHIVED });

export const deleteOnePenomoran = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const getPenomoranActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<PenomoranAction> => {
	const { status, userRole } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set(ACTIONS);

	const disabled =
		typeof status === 'number'
			? (DISABLED_ACTIONS[status] ?? [])
			: Object.values(DISABLED_ACTIONS).flat();
	for (const action of disabled) {
		if (action) actions.delete(action);
	}

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as PenomoranAction);
		}
	}

	return actions;
};
