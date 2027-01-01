import { getPermissions } from '@/features/sistem/auth/service';
import { apiDelete, apiGet, apiPatch, apiPost, type FetcherConfig } from '@/shared/lib/api-client';
import {
	ACCESS_HARI_LIBUR,
	ACTIONS_HARI_LIBUR,
	ACTIONS_HARI_LIBUR_PERMISSION,
	API_HARI_LIBUR_PATH,
	type PresensiHariLiburAction
} from '../constants';
import type { PresensiHariLibur, PresensiHariLiburDetail, PresensiHariLiburInput } from '../types';

export const getPresensiHariLiburList = async (
	params?: FetcherConfig['params'],
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<PresensiHariLibur>>(API_HARI_LIBUR_PATH, {
		signal,
		params
	});
};

export const getPresensiHariLiburDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<PresensiHariLiburDetail>(`${API_HARI_LIBUR_PATH}/${id}`, { signal });
};

export const createPresensiHariLibur = async (data: PresensiHariLiburInput) => {
	return await apiPost<PresensiHariLiburDetail>(API_HARI_LIBUR_PATH, data);
};

export const updatePresensiHariLibur = async (
	id: string,
	data: Partial<PresensiHariLiburInput>
) => {
	return await apiPatch<PresensiHariLiburDetail>(`${API_HARI_LIBUR_PATH}/${id}`, data);
};

export const deletePresensiHariLibur = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_HARI_LIBUR_PATH}/${id}`);
};

export const getPresensiHariLiburActions = (args: {
	userRole?: string | null;
}): Set<PresensiHariLiburAction> => {
	const { userRole } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS_HARI_LIBUR, userRole);
	const actions = new Set<PresensiHariLiburAction>(ACTIONS_HARI_LIBUR);

	for (const [action, permission] of Object.entries(ACTIONS_HARI_LIBUR_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as PresensiHariLiburAction);
		}
	}

	return actions;
};
