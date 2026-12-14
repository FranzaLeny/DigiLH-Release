import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type PegawaiAction
} from './constants';
import type {
	GetOnePegawaiParams,
	GetPegawaiParams,
	Pegawai,
	PegawaiCreateInput,
	PegawaiListItem,
	PegawaiRow,
	PegawaiUpdateInput
} from './types';

export const getPegawaiList = async (params?: GetPegawaiParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<PegawaiListItem>>(`${API_PATH}`, { signal, params });
};

export const getPegawaiDetail = async (
	id: string,
	params?: GetOnePegawaiParams,
	signal?: AbortSignal
) => {
	return await apiGet<Pegawai>(`${API_PATH}/${id}`, { signal, params });
};

export const createPegawai = async (data: PegawaiCreateInput) => {
	return await apiPost<PegawaiRow>(`${API_PATH}`, data);
};

export const updatePegawai = async (id: string, data: PegawaiUpdateInput) => {
	return await apiPatch<PegawaiRow>(`${API_PATH}/${id}`, data);
};

export const deactivatePegawai = async (id: string) =>
	updatePegawai(id, { status: STATUS.INACTIVE });

export const lockPegawai = async (id: string) => updatePegawai(id, { status: STATUS.LOCKED });

export const activatePegawai = async (id: string) => updatePegawai(id, { status: STATUS.ACTIVE });

export const draftPegawai = async (id: string) => updatePegawai(id, { status: STATUS.DRAFT });

export const archivePegawai = async (id: string) => updatePegawai(id, { status: STATUS.ARCHIVED });

export const deleteOnePegawai = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const getPegawaiActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<PegawaiAction> => {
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
			actions.delete(action as PegawaiAction);
		}
	}

	return actions;
};
