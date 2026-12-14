import { getPermissions } from '@/features/sistem/auth/service';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import { ACCESS, ACTIONS, ACTIONS_PERMISSION, API_PATH, type RkaSubGiatAction } from './constants';
import type {
	GetRkaSubGiatListParams,
	RkaSubGiat,
	RkaSubGiatCreateInput,
	RkaSubGiatListItem,
	RkaSubGiatRow,
	RkaSubGiatUpdateInput
} from './types';

export const getRkaSubGiatList = async (params?: GetRkaSubGiatListParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<RkaSubGiatListItem>>(`${API_PATH}`, { signal, params });
};

export const getRkaSubGiatDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<RkaSubGiat>(`${API_PATH}/${id}`, { signal });
};

export const createRkaSubGiat = async (data: RkaSubGiatCreateInput) => {
	return await apiPost<RkaSubGiatRow>(`${API_PATH}`, data);
};

export const updateRkaSubGiat = async (id: string, data: RkaSubGiatUpdateInput) => {
	return await apiPatch<RkaSubGiatRow>(`${API_PATH}/${id}`, data);
};

export const deleteRkaSubGiat = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const lockSubGiat = async (id: string) => {
	return await updateRkaSubGiat(id, { kunciBl: 1 });
};

export const unlockSubGiat = async (id: string) => {
	return await updateRkaSubGiat(id, { kunciBl: 0 });
};

export const lockRincianSubGiat = async (id: string) => {
	return await updateRkaSubGiat(id, { kunciBlRinci: 1 });
};

export const unlockRincianSubGiat = async (id: string) => {
	return await updateRkaSubGiat(id, { kunciBlRinci: 0 });
};

export const getRkaSubGiatActions = (args: {
	kunciBl?: number;
	kunciBlRinci?: number;
	userRole?: string | null;
	jadwalLocked?: boolean;
}): Set<RkaSubGiatAction> => {
	const { kunciBl, kunciBlRinci, userRole, jadwalLocked } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set(ACTIONS);

	if (kunciBl) {
		actions.delete('edit');
		actions.delete('delete');
		actions.delete('lockBl');
	} else {
		actions.delete('unlockBl');
	}

	if (kunciBlRinci) {
		actions.delete('lockBlRinci');
	} else {
		actions.delete('unlockBlRinci');
	}

	if (jadwalLocked) {
		actions.delete('edit');
		actions.delete('delete');
		actions.delete('create');
		actions.delete('unlockBl');
		actions.delete('unlockBlRinci');
	}
	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as RkaSubGiatAction);
		}
	}
	return actions;
};
