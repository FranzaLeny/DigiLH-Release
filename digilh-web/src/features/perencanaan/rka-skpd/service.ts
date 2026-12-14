import { getPermissions } from '@/features/sistem/auth/service';
import { apiGet, apiPatch } from '@/shared/lib/api-client';
import { ACCESS, ACTIONS, ACTIONS_PERMISSION, API_PATH, type RkaSkpdAction } from './constants';
import type { GetRkaSkpdParams, RkaSkpdDetail, RkaSkpdListItem, RkaSkpdUpdateInput } from './types';

export const getRkaSkpdList = async (params: GetRkaSkpdParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<RkaSkpdListItem>>(`${API_PATH}`, { signal, params });
};

export const getRkaSkpdDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<RkaSkpdDetail>(`${API_PATH}/${id}`, { signal });
};

export const updateRkaSkpd = async (id: string, data: RkaSkpdUpdateInput) => {
	return await apiPatch<RkaSkpdDetail>(`${API_PATH}/${id}`, data);
};

export const getRkaSkpdActions = (args: { userRole?: string | null }): Set<RkaSkpdAction> => {
	const { userRole } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set(ACTIONS);

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as RkaSkpdAction);
		}
	}

	return actions;
};
