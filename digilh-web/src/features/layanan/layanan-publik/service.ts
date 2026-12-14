import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type LayananPublikAction
} from './constants';
import type {
	GetLayananPublikParams,
	GetOneLayananPublikParams,
	LayananPublik,
	LayananPublikCreateInput,
	LayananPublikListItem,
	LayananPublikRow,
	LayananPublikUpdateInput
} from './types';

export const getLayananPublikList = async (
	params?: GetLayananPublikParams,
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<LayananPublikListItem>>(`${API_PATH}`, {
		signal,
		params
	});
};

export const getLayananPublikDetail = async (
	id: string,
	params?: GetOneLayananPublikParams,
	signal?: AbortSignal
) => {
	return await apiGet<LayananPublik>(`${API_PATH}/${id}`, { signal, params });
};

export const createLayananPublik = async (data: LayananPublikCreateInput) => {
	return await apiPost<LayananPublikRow>(`${API_PATH}`, data);
};

export const updateLayananPublik = async (id: string, data: LayananPublikUpdateInput) => {
	return await apiPatch<LayananPublikRow>(`${API_PATH}/${id}`, data);
};

export const deleteLayananPublik = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const activateLayananPublik = async (id: string) =>
	updateLayananPublik(id, { status: STATUS.ACTIVE });

export const deactivateLayananPublik = async (id: string) =>
	updateLayananPublik(id, { status: STATUS.INACTIVE });

export const draftLayananPublik = async (id: string) =>
	updateLayananPublik(id, { status: STATUS.DRAFT });

export const archiveLayananPublik = async (id: string) =>
	updateLayananPublik(id, { status: STATUS.ARCHIVED });

export const getLayananPublikActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<LayananPublikAction> => {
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
			actions.delete(action as LayananPublikAction);
		}
	}

	return actions;
};
