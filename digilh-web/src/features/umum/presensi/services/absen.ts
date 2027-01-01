import { getPermissions, hasRole } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost, type FetcherConfig } from '@/shared/lib/api-client';
import {
	ACCESS_ABSEN,
	ACTIONS_ABSEN,
	ACTIONS_ABSEN_PERMISSION,
	API_ABSEN_PATH,
	DISABLED_ABSEN_ACTIONS,
	type PresensiAbsenAction
} from '../constants';
import type { PresensiAbsen, PresensiAbsenDetail, PresensiAbsenInput } from '../types';

export const getPresensiAbsenList = async (
	params?: FetcherConfig['params'],
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<PresensiAbsen>>(API_ABSEN_PATH, { signal, params });
};

export const getPresensiAbsenDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<PresensiAbsenDetail>(`${API_ABSEN_PATH}/${id}`, { signal });
};

export const createPresensiAbsen = async (data: PresensiAbsenInput) => {
	return await apiPost<PresensiAbsenDetail>(API_ABSEN_PATH, data);
};

export const updatePresensiAbsen = async (
	id: string,
	data: Partial<PresensiAbsenInput> & { status?: number }
) => {
	return await apiPatch<PresensiAbsenDetail>(`${API_ABSEN_PATH}/${id}`, data);
};

export const deletePresensiAbsen = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_ABSEN_PATH}/${id}`);
};

export const getPresensiAbsenActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<PresensiAbsenAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS_ABSEN, userRole);
	const actions = new Set<PresensiAbsenAction>(ACTIONS_ABSEN);

	if (typeof status === 'number') {
		if (status === STATUS.APPROVED || status === STATUS.REJECTED) {
			if (!hasRole(userRole, ['admin', 'admin_kepegawaian'])) {
				actions.delete('delete');
				actions.delete('edit');
			}
		}

		const disableActions = DISABLED_ABSEN_ACTIONS[status];
		if (disableActions) {
			disableActions.forEach((action) => actions.delete(action));
		}
	} else {
		for (const action of Object.values(DISABLED_ABSEN_ACTIONS).flat()) {
			if (action) actions.delete(action);
		}
	}

	for (const [action, permission] of Object.entries(ACTIONS_ABSEN_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as PresensiAbsenAction);
		}
	}

	return actions;
};
