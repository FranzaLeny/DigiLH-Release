import { getPermissions } from '@/features/sistem/auth/service';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type SuratKeluarAction
} from './constants';
import type {
	GetOneSuratKeluarParams,
	GetSuratKeluarParams,
	SuratKeluar,
	SuratKeluarCreateInput,
	SuratKeluarListItem,
	SuratKeluarRow,
	SuratKeluarUpdateInput
} from './types';

export const getSuratKeluarList = async (params?: GetSuratKeluarParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<SuratKeluarListItem>>(`${API_PATH}`, { signal, params });
};

export const getSuratKeluarDetail = async (
	id: string,
	params?: GetOneSuratKeluarParams,
	signal?: AbortSignal
) => {
	return await apiGet<SuratKeluar>(`${API_PATH}/${id}`, { signal, params });
};

export const createSuratKeluar = async (data: SuratKeluarCreateInput) => {
	return await apiPost<SuratKeluarRow>(`${API_PATH}`, data);
};

export const updateSuratKeluar = async (id: string, data: SuratKeluarUpdateInput) => {
	return await apiPatch<SuratKeluarRow>(`${API_PATH}/${id}`, data);
};

export const assignRegisterNumber = async (id: string) => {
	return apiPost<SuratKeluarListItem>(`${API_PATH}/${id}/register-number`);
};

export const revokeRegisterNumber = async (id: string) => {
	return apiDelete<SuratKeluarListItem>(`${API_PATH}/${id}/register-number`);
};

export const deleteOneSuratKeluar = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const getSuratKeluarActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<SuratKeluarAction> => {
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
			actions.delete(action as SuratKeluarAction);
		}
	}

	return actions;
};
