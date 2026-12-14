import { getPermissions } from '@/features/sistem/auth/service';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	type AkunAction,
	API_PATH,
	INITIAL_DEFAULT_VALUES
} from './constants';
import type {
	AkunPerencanaan,
	AkunPerencanaanCreateInput,
	AkunPerencanaanListItem,
	AkunPerencanaanRow,
	AkunPerencanaanUpdateInput,
	GetAkunPerencanaanParams,
	GetOneAkunPerencanaanParams
} from './types';

export const getAkunPerencanaanList = async (
	params?: GetAkunPerencanaanParams,
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<AkunPerencanaanListItem>>(`${API_PATH}`, {
		signal,
		params
	});
};

export const getAkunPerencanaanDetail = async (
	id: string,
	params?: GetOneAkunPerencanaanParams,
	signal?: AbortSignal
) => {
	return await apiGet<AkunPerencanaan>(`${API_PATH}/${id}`, { signal, params });
};

export const createAkunPerencanaan = async (data: AkunPerencanaanCreateInput) => {
	return await apiPost<AkunPerencanaanRow>(`${API_PATH}`, data);
};

export const updateAkunPerencanaan = async (id: string, data: AkunPerencanaanUpdateInput) => {
	return await apiPatch<AkunPerencanaanRow>(`${API_PATH}/${id}`, data);
};

export const deleteAkunPerencanaan = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const getAkunActions = (args: { userRole?: string | null }): Set<AkunAction> => {
	const { userRole } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set(ACTIONS);

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as AkunAction);
		}
	}

	return actions;
};

export const getDefaultAkunValues = (data?: AkunPerencanaan) => {
	if (!data) return INITIAL_DEFAULT_VALUES;

	return {
		...INITIAL_DEFAULT_VALUES,
		...data,
		parentId: data.parentId || null,
		deskripsi: data.deskripsi || null,
		sipdDaerahId: data.sipdDaerahId || null,
		sipdJnsDanaId: data.sipdJnsDanaId || null,
		tahun: data.tahun?.map((t) => t.tahun) || [new Date().getFullYear()]
	};
};
