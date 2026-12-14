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
	type LabTitikPantauAction
} from './constants';
import type {
	GetLabTitikPantauListParams,
	LabTitikPantauCreateInput,
	LabTitikPantauDetail,
	LabTitikPantauListItem,
	LabTitikPantauRow,
	LabTitikPantauUpdateInput
} from './types';

export const getLabTitikPantauList = async (
	params?: GetLabTitikPantauListParams,
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<LabTitikPantauListItem>>(API_PATH, { params, signal });
};

export const getLabTitikPantauDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<LabTitikPantauDetail>(`${API_PATH}/${id}`, { signal });
};

export const createLabTitikPantau = async (data: LabTitikPantauCreateInput) => {
	return await apiPost<LabTitikPantauRow>(API_PATH, data);
};

export const updateLabTitikPantau = async (id: string, data: LabTitikPantauUpdateInput) => {
	return await apiPatch<LabTitikPantauRow>(`${API_PATH}/${id}`, data);
};

export const deleteLabTitikPantau = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const activateLabTitikPantau = async (id: string) => {
	return await apiPatch<LabTitikPantauRow>(`${API_PATH}/${id}`, { status: STATUS.ACTIVE });
};

export const deactivateLabTitikPantau = async (id: string) => {
	return await apiPatch<LabTitikPantauRow>(`${API_PATH}/${id}`, { status: STATUS.INACTIVE });
};

export const getLabTitikPantauActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<LabTitikPantauAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set(ACTIONS);

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as LabTitikPantauAction);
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

export const getDefaultLabTitikPantauValues = (
	data?: LabTitikPantauDetail
): LabTitikPantauCreateInput => {
	if (!data) return INITIAL_DEFAULT_VALUES;
	return {
		nama: data.nama,
		alamat: data.alamat,
		latitude: data.latitude,
		longitude: data.longitude
	};
};
