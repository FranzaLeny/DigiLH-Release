import { getPermissions } from '@/features/sistem/auth/service';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type SuratMasukAction
} from './constants';
import type {
	GetSuratMasukParams,
	SuratMasuk,
	SuratMasukCreateInput,
	SuratMasukListItem,
	SuratMasukRow,
	SuratMasukUpdateInput
} from './types';

export const getSuratMasukList = async (params?: GetSuratMasukParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<SuratMasukListItem>>(`${API_PATH}`, { signal, params });
};

export const getSuratMasukDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<SuratMasuk>(`${API_PATH}/${id}`, { signal });
};

export const createSuratMasuk = async (data: SuratMasukCreateInput) => {
	return await apiPost<SuratMasukRow>(`${API_PATH}`, data);
};

export const updateSuratMasuk = async (id: string, data: SuratMasukUpdateInput) => {
	return await apiPatch<SuratMasukRow>(`${API_PATH}/${id}`, data);
};

export const lockSuratMasuk = async (id: string) => {
	return await apiPost<SuratMasukRow>(`${API_PATH}/${id}/lock`);
};

export const unlockSuratMasuk = async (id: string) => {
	return await apiDelete<SuratMasuk>(`${API_PATH}/${id}/lock`);
};

export const deleteOneSuratMasuk = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const getSuratMasukActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<SuratMasukAction> => {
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
			actions.delete(action as SuratMasukAction);
		}
	}

	return actions;
};
