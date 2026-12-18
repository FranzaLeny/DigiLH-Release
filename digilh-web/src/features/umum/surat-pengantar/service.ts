import { getPermissions } from '@/features/sistem/auth/service';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type SuratPengantarAction
} from './constants';
import type {
	GetSuratPengantarParams,
	SuratPengantar,
	SuratPengantarCreateInput,
	SuratPengantarListItem,
	SuratPengantarTerimaInput,
	SuratPengantarUpdateInput
} from './types';

export const getSuratPengantarList = async (
	params?: GetSuratPengantarParams,
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<SuratPengantarListItem>>(`${API_PATH}`, {
		signal,
		params
	});
};

export const getSuratPengantarDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<SuratPengantar>(`${API_PATH}/${id}`, { signal });
};

export const createSuratPengantar = async (data: SuratPengantarCreateInput) => {
	return await apiPost<SuratPengantar>(`${API_PATH}`, data);
};

export const updateSuratPengantar = async (id: string, data: SuratPengantarUpdateInput) => {
	return await apiPatch<SuratPengantar>(`${API_PATH}/${id}`, data);
};

export const assignRegisterNumber = async (id: string) => {
	return await apiPost<SuratPengantar>(`${API_PATH}/${id}/register-number`);
};

export const revokeRegisterNumber = async (id: string) => {
	return await apiDelete<SuratPengantar>(`${API_PATH}/${id}/register-number`);
};

export const recordSuratPengantarTerima = async (id: string, data: SuratPengantarTerimaInput) => {
	return await apiPatch<SuratPengantar>(`${API_PATH}/${id}/terima`, data);
};

export const deleteOneSuratPengantar = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const getSuratPengantarActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<SuratPengantarAction> => {
	const { status, userRole } = args;
	if (!userRole) return new Set<SuratPengantarAction>();

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set<SuratPengantarAction>(ACTIONS);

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
	}

	return actions;
};
