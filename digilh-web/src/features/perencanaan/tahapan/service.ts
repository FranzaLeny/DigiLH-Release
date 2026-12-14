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
	type TahapanAction
} from './constants';
import type {
	GetTahapanParams,
	Tahapan,
	TahapanCreateInput,
	TahapanListItem,
	TahapanRow,
	TahapanUpdateInput
} from './types';

export const getTahapanList = async (params?: GetTahapanParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<TahapanListItem>>(`${API_PATH}`, { signal, params });
};

export const getTahapanDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<Tahapan>(`${API_PATH}/${id}`, { signal });
};

export const createTahapan = async (data: TahapanCreateInput) => {
	return await apiPost<TahapanRow>(`${API_PATH}`, data);
};

export const updateTahapan = async (id: string, data: TahapanUpdateInput) => {
	return await apiPatch<TahapanRow>(`${API_PATH}/${id}`, data);
};

export const deleteTahapan = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const activateTahapan = async (id: string) => {
	return await updateTahapan(id, { status: STATUS.ACTIVE });
};

export const deactivateTahapan = async (id: string) => {
	return await updateTahapan(id, { status: STATUS.INACTIVE });
};

export const lockTahapan = async (id: string) => {
	return await updateTahapan(id, { status: STATUS.LOCKED });
};

export const draftTahapan = async (id: string) => {
	return await updateTahapan(id, { status: STATUS.DRAFT });
};

export const archiveTahapan = async (id: string) => {
	return await updateTahapan(id, { status: STATUS.ARCHIVED });
};

export const getTahapanActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<TahapanAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set(ACTIONS);

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as TahapanAction);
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

export const getDefaultTahapanValues = (data?: Tahapan) => {
	if (!data) return INITIAL_DEFAULT_VALUES;

	return {
		...INITIAL_DEFAULT_VALUES,
		...data,
		statusTahap: data.statusTahap || null,
		tipeTahap: data.tipeTahap || null
	};
};
