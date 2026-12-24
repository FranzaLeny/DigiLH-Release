import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	JENIS_NASKAH_ACCESS,
	JENIS_NASKAH_ACTIONS,
	JENIS_NASKAH_ACTIONS_PERMISSION,
	JENIS_NASKAH_API_PATH,
	JENIS_NASKAH_DISABLED_ACTIONS,
	type JenisNaskahAction,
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
	return await apiGet<ResApiWithPagination<JenisNaskahListItem>>(JENIS_NASKAH_API_PATH, {
		signal,
		params
	});
};

export const getJenisNaskahDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<JenisNaskah>(`${JENIS_NASKAH_API_PATH}/${id}`, { signal });
};

export const createJenisNaskah = async (data: JenisNaskahCreateInput) => {
	return await apiPost<JenisNaskahRow>(JENIS_NASKAH_API_PATH, data);
};

export const updateJenisNaskah = async (id: string, data: JenisNaskahUpdateInput) => {
	return await apiPatch<JenisNaskahRow>(`${JENIS_NASKAH_API_PATH}/${id}`, data);
};

export const activateJenisNaskah = async (id: string) =>
	updateJenisNaskah(id, { status: STATUS.ACTIVE });

export const deactivateJenisNaskah = async (id: string) =>
	updateJenisNaskah(id, { status: STATUS.INACTIVE });

export const deleteJenisNaskah = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${JENIS_NASKAH_API_PATH}/${id}`);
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

export const getJenisNaskahActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<JenisNaskahAction> => {
	const { status, userRole } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(JENIS_NASKAH_ACCESS, userRole);
	const actions = new Set(JENIS_NASKAH_ACTIONS);

	const disabled =
		typeof status === 'number'
			? (JENIS_NASKAH_DISABLED_ACTIONS[status] ?? [])
			: Object.values(JENIS_NASKAH_DISABLED_ACTIONS).flat();
	for (const action of disabled) {
		if (action) actions.delete(action);
	}

	for (const [action, permission] of Object.entries(JENIS_NASKAH_ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as JenisNaskahAction);
		}
	}

	return actions;
};
