import { getRoleAccess } from '@/features/sistem/auth/auth-access';
import { apiDelete, apiGet, apiPatch, apiPost, type FetcherConfig } from '@/shared/lib/api-client';
import {
	ACCESS_ORGANISASI,
	ACCESS_SUB_ORGANISASI,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	ORGANISASI_ACTIONS,
	ORGANISASI_ACTIONS_PERMISSION,
	type OrganisasiAction,
	type SubOrganisasiAction
} from './constants';
import type {
	OrganisasiDetail,
	OrganisasiRow,
	OrganisasiUpdateInput,
	SubOrganisasiCreateInput,
	SubOrganisasiRow,
	SubOrganisasiUpdateInput
} from './types';

export const getOrganisasi = async (config?: FetcherConfig) => {
	return await apiGet<OrganisasiDetail>(`${API_PATH}`, config);
};

export const updateOrganisasi = async (data: OrganisasiUpdateInput) => {
	return await apiPatch<OrganisasiRow>(`${API_PATH}`, data);
};

export const getSubOrganisasiList = async (signal?: AbortSignal) => {
	return await apiGet<{ items: SubOrganisasiRow[] }>(`${API_PATH}/sub-organisasi`, { signal });
};

export const getSubOrganisasiDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<SubOrganisasiRow>(`${API_PATH}/sub-organisasi/${id}`, { signal });
};

export const createSubOrganisasi = async (data: SubOrganisasiCreateInput) => {
	return await apiPost<SubOrganisasiRow>(`${API_PATH}/sub-organisasi`, data);
};

export const updateSubOrganisasi = async (id: string, data: SubOrganisasiUpdateInput) => {
	return await apiPatch<SubOrganisasiRow>(`${API_PATH}/sub-organisasi/${id}`, data);
};

export const deleteSubOrganisasi = async (id: string) => {
	return await apiDelete<{ deleted: true }>(`${API_PATH}/sub-organisasi/${id}`);
};

export const getOrganisasiActions = (props: { userRole?: string | null }) => {
	const actions = new Set<OrganisasiAction>();
	for (const action of ORGANISASI_ACTIONS) {
		const permission = ORGANISASI_ACTIONS_PERMISSION[action];
		const { hasPermission } = getRoleAccess(props.userRole, { [ACCESS_ORGANISASI]: [permission] });
		if (hasPermission) {
			actions.add(action);
		}
	}
	return actions;
};

export const getSubOrganisasiActions = (props: { userRole?: string | null }) => {
	const actions = new Set<SubOrganisasiAction>();
	for (const action of ACTIONS) {
		const permission = ACTIONS_PERMISSION[action];
		const { hasPermission } = getRoleAccess(props.userRole, {
			[ACCESS_SUB_ORGANISASI]: [permission]
		});
		if (hasPermission) {
			actions.add(action);
		}
	}
	return actions;
};
