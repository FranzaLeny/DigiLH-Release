import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type LabPermohonanAction
} from './constants';
import type {
	GetLabPermohonanListParams,
	LabPermohonanCreateInput,
	LabPermohonanDetail,
	LabPermohonanListItem,
	LabPermohonanRow,
	LabPermohonanUpdateInput
} from './types';

export const getLabPermohonanList = async (
	params?: GetLabPermohonanListParams,
	signal?: AbortSignal
): Promise<ResApiWithPagination<LabPermohonanListItem>> => {
	return apiGet<ResApiWithPagination<LabPermohonanListItem>>(API_PATH, { params, signal });
};

export const getLabPermohonanDetail = async (
	id: string,
	signal?: AbortSignal
): Promise<LabPermohonanDetail> => {
	return apiGet<LabPermohonanDetail>(`${API_PATH}/${id}`, { signal });
};

export const createLabPermohonan = async (
	data: LabPermohonanCreateInput
): Promise<LabPermohonanRow & { nomor: string }> => {
	return apiPost<LabPermohonanRow & { nomor: string }>(API_PATH, data);
};

export const updateLabPermohonan = async (
	id: string,
	data: LabPermohonanUpdateInput
): Promise<LabPermohonanRow & { nomor: string }> => {
	return apiPatch<LabPermohonanRow & { nomor: string }>(`${API_PATH}/${id}`, data);
};

export const deleteLabPermohonan = async (id: string): Promise<{ deleted: boolean }> => {
	return apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const getPermohonanActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<LabPermohonanAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set(ACTIONS);

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as LabPermohonanAction);
		}
	}

	const disabled =
		typeof status === 'number'
			? status >= STATUS.FINALIZED
				? ['edit' as const, 'delete' as const]
				: (DISABLED_ACTIONS[status] ?? [])
			: Object.values(DISABLED_ACTIONS).flat();
	for (const action of disabled) {
		if (action) actions.delete(action);
	}

	return actions;
};

// Aliases
export const getPermohonanList = getLabPermohonanList;
export const getPermohonanDetail = getLabPermohonanDetail;
export const createPermohonan = createLabPermohonan;
export const updatePermohonan = updateLabPermohonan;
export const deletePermohonan = deleteLabPermohonan;
export const getLabPermohonanActions = getPermohonanActions;
