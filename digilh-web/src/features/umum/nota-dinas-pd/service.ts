import { getPermissions } from '@/features/sistem/auth/service';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type NotaDinasPdAction
} from './constants';
import type {
	GenerateNotaDinasDariPdInput,
	NotaDinasPdDetail,
	NotaDinasPdDraftSuggestion,
	NotaDinasPdInput,
	NotaDinasPdListItem,
	NotaDinasPdListParams,
	OpsiPenomoranResponse
} from './types';

export const getNotaDinasPdActions = (args: {
	status?: number | null;
	userRole?: string | null;
	userId?: string | null;
	createdBy?: string | null;
}): Set<NotaDinasPdAction> => {
	const { status, userRole, userId, createdBy } = args;
	if (!userRole) return new Set<NotaDinasPdAction>();

	const permissions = getPermissions(ACCESS, userRole);
	const isAdmin = userRole.toLowerCase().includes('admin');
	const isOwner = Boolean(userId && createdBy && userId === createdBy);
	const actions = new Set<NotaDinasPdAction>(ACTIONS);

	const disabled =
		typeof status === 'number'
			? (DISABLED_ACTIONS[status] ?? [])
			: Object.values(DISABLED_ACTIONS).flat();
	for (const action of disabled) {
		if (action) actions.delete(action);
	}

	for (const action of ACTIONS) {
		const permission = ACTIONS_PERMISSION[action];
		if (permission && !permissions.has(permission)) {
			actions.delete(action);
		}
		if (
			(action === 'edit' || action === 'delete') &&
			createdBy &&
			userId &&
			!isAdmin &&
			!isOwner &&
			!permissions.has('register')
		) {
			actions.delete(action);
		}
	}
	return actions;
};

export const getNotaDinasPdList = async (
	params: NotaDinasPdListParams = {},
	signal?: AbortSignal
) => {
	return apiGet<ResApiWithPagination<NotaDinasPdListItem>>(API_PATH, { signal, params });
};

export const fetchNotaDinasPdDetail = async (id: string): Promise<NotaDinasPdDetail> => {
	return apiGet<NotaDinasPdDetail>(`${API_PATH}/${id}`);
};

export const fetchOpsiPenomoranNotaDinas = async (
	skpdId: string,
	tahun: number
): Promise<OpsiPenomoranResponse> => {
	return apiGet<OpsiPenomoranResponse>(`${API_PATH}/opsi-penomoran`, { params: { skpdId, tahun } });
};

export const generateNotaDinasDariPdApi = async (
	payload: GenerateNotaDinasDariPdInput
): Promise<NotaDinasPdDraftSuggestion> => {
	return apiPost<NotaDinasPdDraftSuggestion>(`${API_PATH}/generate-dari-pd`, payload);
};

export const createNotaDinasPdApi = async (
	payload: NotaDinasPdInput
): Promise<NotaDinasPdDetail> => {
	return apiPost<NotaDinasPdDetail>(API_PATH, payload);
};

export const updateNotaDinasPdApi = async (
	id: string,
	payload: Partial<NotaDinasPdInput>
): Promise<NotaDinasPdDetail> => {
	return apiPatch<NotaDinasPdDetail>(`${API_PATH}/${id}`, payload);
};

export const deleteNotaDinasPdApi = async (id: string): Promise<{ deleted: boolean }> => {
	return apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const registerNotaDinasPdApi = async (
	id: string,
	payload?: { tanggal?: string }
): Promise<NotaDinasPdDetail> => {
	return apiPost<NotaDinasPdDetail>(`${API_PATH}/${id}/register-number`, payload ?? {});
};

export const revokeNotaDinasPdApi = async (id: string): Promise<NotaDinasPdDetail> => {
	return apiDelete<NotaDinasPdDetail>(`${API_PATH}/${id}/register-number`);
};
