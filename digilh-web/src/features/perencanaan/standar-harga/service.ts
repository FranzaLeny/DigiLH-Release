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
	type StandarHargaAction
} from './constants';
import type {
	GetStandarHargaParams,
	StandarHarga,
	StandarHargaCreateInput,
	StandarHargaListItem,
	StandarHargaRow,
	StandarHargaUpdateInput
} from './types';

export const getStandarHargaList = async (params?: GetStandarHargaParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<StandarHargaListItem>>(`${API_PATH}`, { signal, params });
};

export const getStandarHargaDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<StandarHarga>(`${API_PATH}/${id}`, { signal });
};

export const createStandarHarga = async (data: StandarHargaCreateInput) => {
	return await apiPost<StandarHargaRow>(`${API_PATH}`, data);
};

export const updateStandarHarga = async (id: string, data: StandarHargaUpdateInput) => {
	return await apiPatch<StandarHargaRow>(`${API_PATH}/${id}`, data);
};

export const deleteStandarHarga = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const lockStandarHarga = async (id: string) => {
	return await updateStandarHarga(id, { status: STATUS.LOCKED });
};

export const activateStandarHarga = async (id: string) => {
	return await updateStandarHarga(id, { status: STATUS.ACTIVE });
};

export const draftStandarHarga = async (id: string) => {
	return await updateStandarHarga(id, { status: STATUS.DRAFT });
};

export const getStandarHargaActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<StandarHargaAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set(ACTIONS);

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as StandarHargaAction);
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

export const getDefaultStandarHargaValues = (data?: StandarHarga) => {
	if (!data) return INITIAL_DEFAULT_VALUES;

	return { ...INITIAL_DEFAULT_VALUES, ...data, akunId: data.akun ? data.akun.map((a) => a.id) : [] };
};
