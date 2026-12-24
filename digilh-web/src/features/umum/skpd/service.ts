import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type SkpdAction
} from './constants';
import type {
	GetOneSkpdParams,
	GetSkpdParams,
	Skpd,
	SkpdCreateInput,
	SkpdListItem,
	SkpdPrerequisites,
	SkpdRow,
	SkpdUpdateInput
} from './types';

export const getSkpdList = async (params?: GetSkpdParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<SkpdListItem>>(`${API_PATH}`, { signal, params });
};
export const getSkpdDetail = async (
	id: string,
	params?: GetOneSkpdParams,
	signal?: AbortSignal
) => {
	return await apiGet<Skpd>(`${API_PATH}/${id}`, { signal, params });
};

export const getSkpdPrerequisites = async (
	id: string,
	params?: { tahun?: number },
	signal?: AbortSignal
) => {
	return await apiGet<SkpdPrerequisites>(`${API_PATH}/${id}/prerequisites`, { signal, params });
};

export const createSkpd = async (data: SkpdCreateInput) => {
	return await apiPost<SkpdRow>(`${API_PATH}`, data);
};

export const updateSkpd = async (id: string, data: SkpdUpdateInput) => {
	return await apiPatch<SkpdRow>(`${API_PATH}/${id}`, data);
};

export const deactivateSkpd = async (id: string) => updateSkpd(id, { status: STATUS.INACTIVE });

export const activateSkpd = async (id: string) => updateSkpd(id, { status: STATUS.ACTIVE });

export const draftSkpd = async (id: string) => updateSkpd(id, { status: STATUS.DRAFT });

export const archiveSkpd = async (id: string) => updateSkpd(id, { status: STATUS.ARCHIVED });

export const setDefaultSkpd = async (id: string) => updateSkpd(id, { isDefault: 1 });

export const deleteOneSkpd = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const getSkpdActions = (args: {
	status?: number | null;
	userRole?: string | null;
	isDefault?: number | null;
}): Set<SkpdAction> => {
	const { status, userRole, isDefault } = args;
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
			actions.delete(action as SkpdAction);
		}
	}

	if (isDefault === 1) {
		for (const action of actions) {
			if (action !== 'view' && action !== 'list') {
				actions.delete(action);
			}
		}
	}

	return actions;
};
