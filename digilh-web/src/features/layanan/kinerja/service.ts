import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type KinerjaAction
} from './constants';
import type {
	GetKinerjaParams,
	GetOneKinerjaParams,
	Kinerja,
	KinerjaCreateInput,
	KinerjaListItem,
	KinerjaRow,
	KinerjaUpdateInput
} from './types';

export const getKinerjaList = async (params?: GetKinerjaParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<KinerjaListItem>>(`${API_PATH}`, { signal, params });
};

export const getKinerjaDetail = async (
	id: string,
	params?: GetOneKinerjaParams,
	signal?: AbortSignal
) => {
	return await apiGet<Kinerja>(`${API_PATH}/${id}`, { signal, params });
};

export const createKinerja = async (data: KinerjaCreateInput) => {
	return await apiPost<KinerjaRow>(`${API_PATH}`, data);
};

export const updateKinerja = async (id: string, data: KinerjaUpdateInput) => {
	return await apiPatch<KinerjaRow>(`${API_PATH}/${id}`, data);
};

export const deactivateKinerja = async (id: string) =>
	updateKinerja(id, { status: STATUS.INACTIVE });

export const activateKinerja = async (id: string) => updateKinerja(id, { status: STATUS.ACTIVE });

export const draftKinerja = async (id: string) => updateKinerja(id, { status: STATUS.DRAFT });

export const archiveKinerja = async (id: string) => updateKinerja(id, { status: STATUS.ARCHIVED });

export const deleteOneKinerja = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const getKinerjaActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<KinerjaAction> => {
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
			actions.delete(action as KinerjaAction);
		}
	}

	return actions;
};
