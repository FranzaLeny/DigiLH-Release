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
	type SatuanAction
} from './constants';
import type {
	GetSatuanParams,
	SatuanPerencanaan,
	SatuanPerencanaanCreateInput,
	SatuanPerencanaanListItem,
	SatuanPerencanaanRow,
	SatuanPerencanaanUpdateInput
} from './types';

export const getSatuanList = async (params?: GetSatuanParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<SatuanPerencanaanListItem>>(`${API_PATH}`, {
		signal,
		params
	});
};

export const getSatuanDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<SatuanPerencanaan>(`${API_PATH}/${id}`, { signal });
};

export const createSatuan = async (data: SatuanPerencanaanCreateInput) => {
	return await apiPost<SatuanPerencanaanRow>(`${API_PATH}`, data);
};

export const updateSatuan = async (id: string, data: SatuanPerencanaanUpdateInput) => {
	return await apiPatch<SatuanPerencanaanRow>(`${API_PATH}/${id}`, data);
};

export const deleteSatuan = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const lockSatuan = async (id: string) => {
	return await updateSatuan(id, { status: STATUS.LOCKED });
};

export const activateSatuan = async (id: string) => {
	return await updateSatuan(id, { status: STATUS.ACTIVE });
};

export const draftSatuan = async (id: string) => {
	return await updateSatuan(id, { status: STATUS.DRAFT });
};

export const getSatuanActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<SatuanAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set(ACTIONS);

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as SatuanAction);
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

export const getDefaultSatuanValues = (data?: SatuanPerencanaan) => {
	if (!data) return INITIAL_DEFAULT_VALUES;

	return { ...INITIAL_DEFAULT_VALUES, ...data };
};
