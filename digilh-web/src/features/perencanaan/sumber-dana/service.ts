import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	INITIAL_DEFAULT_VALUES,
	type SumberDanaAction
} from './constants';
import type {
	GetSumberDanaParams,
	SumberDana,
	SumberDanaCreateInput,
	SumberDanaListItem,
	SumberDanaRow,
	SumberDanaUpdateInput
} from './types';

export const getSumberDanaList = async (params?: GetSumberDanaParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<SumberDanaListItem>>(`${API_PATH}`, { signal, params });
};

export const getSumberDanaDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<SumberDana>(`${API_PATH}/${id}`, { signal });
};

export const createSumberDana = async (data: SumberDanaCreateInput) => {
	return await apiPost<SumberDanaRow>(`${API_PATH}`, data);
};

export const updateSumberDana = async (id: string, data: SumberDanaUpdateInput) => {
	return await apiPatch<SumberDanaRow>(`${API_PATH}/${id}`, data);
};

export const deleteSumberDana = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const lockSumberDana = async (id: string) => {
	return await updateSumberDana(id, { status: STATUS.LOCKED });
};

export const activateSumberDana = async (id: string) => {
	return await updateSumberDana(id, { status: STATUS.ACTIVE });
};

export const draftSumberDana = async (id: string) => {
	return await updateSumberDana(id, { status: STATUS.DRAFT });
};

export const getSumberDanaActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<SumberDanaAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set(ACTIONS);

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as SumberDanaAction);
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

export const getDefaultSumberDanaValues = (data?: SumberDana) => {
	if (!data) return INITIAL_DEFAULT_VALUES;

	return { ...INITIAL_DEFAULT_VALUES, ...data };
};
