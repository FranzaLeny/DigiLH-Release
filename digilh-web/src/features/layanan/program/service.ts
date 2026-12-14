import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type ProgramAction
} from './constants';
import type {
	GetOneProgramParams,
	GetProgramParams,
	Program,
	ProgramCreateInput,
	ProgramListItem,
	ProgramRow,
	ProgramUpdateInput
} from './types';

export const getProgramList = async (params?: GetProgramParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<ProgramListItem>>(`${API_PATH}`, { signal, params });
};

export const getProgramDetail = async (
	id: string,
	params?: GetOneProgramParams,
	signal?: AbortSignal
) => {
	return await apiGet<Program>(`${API_PATH}/${id}`, { signal, params });
};

export const getProgramBySlug = async (
	slug: string,
	params?: GetOneProgramParams,
	signal?: AbortSignal
) => {
	return await apiGet<Program>(`${API_PATH}/slug/${slug}`, { signal, params });
};

export const createProgram = async (data: ProgramCreateInput) => {
	return await apiPost<ProgramRow>(`${API_PATH}`, data);
};

export const updateProgram = async (id: string, data: ProgramUpdateInput) => {
	return await apiPatch<ProgramRow>(`${API_PATH}/${id}`, data);
};

export const deactivateProgram = async (id: string) =>
	updateProgram(id, { status: STATUS.INACTIVE });

export const activateProgram = async (id: string) => updateProgram(id, { status: STATUS.ACTIVE });

export const draftProgram = async (id: string) => updateProgram(id, { status: STATUS.DRAFT });

export const archiveProgram = async (id: string) => updateProgram(id, { status: STATUS.ARCHIVED });

export const deleteOneProgram = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const getProgramActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<ProgramAction> => {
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
			actions.delete(action as ProgramAction);
		}
	}

	return actions;
};
