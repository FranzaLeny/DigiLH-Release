import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type FaqAction
} from './constants';
import type {
	FaqCreateInput,
	FaqDetail,
	FaqListItem,
	FaqRow,
	FaqUpdateInput,
	GetFaqListParams,
	GetOneFaqParams
} from './types';

export const getFaqList = async (params?: GetFaqListParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<FaqListItem>>(`${API_PATH}`, { signal, params });
};

export const getFaqDetail = async (id: string, params?: GetOneFaqParams, signal?: AbortSignal) => {
	return await apiGet<FaqDetail>(`${API_PATH}/${id}`, { signal, params });
};

export const createFaq = async (data: FaqCreateInput) => {
	return await apiPost<FaqRow>(`${API_PATH}`, data);
};

export const updateFaq = async (id: string, data: FaqUpdateInput) => {
	return await apiPatch<FaqRow>(`${API_PATH}/${id}`, data);
};

export const deleteFaq = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const activateFaq = async (id: string) => updateFaq(id, { status: STATUS.ACTIVE });

export const deactivateFaq = async (id: string) => updateFaq(id, { status: STATUS.INACTIVE });

export const draftFaq = async (id: string) => updateFaq(id, { status: STATUS.DRAFT });

export const archiveFaq = async (id: string) => updateFaq(id, { status: STATUS.ARCHIVED });

export const getFaqActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<FaqAction> => {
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
			actions.delete(action as FaqAction);
		}
	}

	return actions;
};
