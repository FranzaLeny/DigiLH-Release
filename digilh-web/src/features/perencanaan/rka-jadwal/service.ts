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
	type RkaJadwalAction
} from './constants';
import type {
	GetRkaJadwalParams,
	RkaJadwal,
	RkaJadwalActiveParams,
	RkaJadwalCreateInput,
	RkaJadwalListItem,
	RkaJadwalRow,
	RkaJadwalUpdateInput
} from './types';

export const getRkaJadwalList = async (params?: GetRkaJadwalParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<RkaJadwalListItem>>(`${API_PATH}`, { signal, params });
};

export const getRkaJadwalDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<RkaJadwal>(`${API_PATH}/${id}`, { signal });
};

export const createRkaJadwal = async (data: RkaJadwalCreateInput) => {
	return await apiPost<RkaJadwalRow>(`${API_PATH}`, data);
};

export const updateRkaJadwal = async (id: string, data: RkaJadwalUpdateInput) => {
	return await apiPatch<RkaJadwalRow>(`${API_PATH}/${id}`, data);
};

export const getRkaJadwalActive = async (params?: RkaJadwalActiveParams, signal?: AbortSignal) => {
	return await apiGet<RkaJadwal>(`${API_PATH}/active`, { params, signal });
};

export const deleteRkaJadwal = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const deactivateRkaJadwal = async (id: string) => {
	return await updateRkaJadwal(id, { status: STATUS.INACTIVE });
};

export const activateRkaJadwal = async (id: string, lockId?: string) => {
	if (lockId) {
		await lockRkaJadwal(lockId);
	}
	return await updateRkaJadwal(id, { status: STATUS.ACTIVE });
};

export const lockRkaJadwal = async (id: string) => {
	return await updateRkaJadwal(id, { status: STATUS.LOCKED });
};

export const draftRkaJadwal = async (id: string) => {
	return await updateRkaJadwal(id, { status: STATUS.DRAFT });
};

export const archiveRkaJadwal = async (id: string) => {
	return await updateRkaJadwal(id, { status: STATUS.ARCHIVED });
};

export const getRkaJadwalActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<RkaJadwalAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set(ACTIONS);

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as RkaJadwalAction);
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

export const getDefaultRkaJadwalValues = (data?: Partial<RkaJadwal>) => {
	const date = new Date();
	const waktuMulai = date.toISOString();
	const waktuSelesai = new Date(date);
	waktuSelesai.setDate(waktuSelesai.getDate() + 1);

	if (!data)
		return { ...INITIAL_DEFAULT_VALUES, waktuMulai, waktuSelesai: waktuSelesai.toISOString() };

	return {
		waktuMulai,
		waktuSelesai: waktuSelesai.toISOString(),
		...INITIAL_DEFAULT_VALUES,
		...data,
		namaTahap: data.namaTahap || null
	};
};
