import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type TapdAction
} from './constants';
import type {
	GetTapdAnggotaParams,
	GetTapdParams,
	TapdAnggota,
	TapdAssignInput,
	TapdCreateInput,
	TapdDetail,
	TapdListItem,
	TapdUpdateInput
} from './types';

export const getTapdList = async (params?: GetTapdParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<TapdListItem>>(`${API_PATH}`, { signal, params });
};

export const getTapdAnggotaList = async (params?: GetTapdAnggotaParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<TapdAnggota>>(`${API_PATH}/anggota`, { signal, params });
};

export const getTapdDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<TapdDetail>(`${API_PATH}/${id}`, { signal });
};

export const createTapd = async (data: TapdCreateInput) => {
	return await apiPost<TapdDetail>(`${API_PATH}`, data);
};

export const updateTapd = async (id: string, data: TapdUpdateInput) => {
	return await apiPatch<TapdDetail>(`${API_PATH}/${id}`, data);
};

export const deleteTapd = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const lockTapd = async (id: string) => {
	return await updateTapd(id, { status: STATUS.LOCKED });
};

export const activateTapd = async (id: string) => {
	return await updateTapd(id, { status: STATUS.ACTIVE });
};

export const draftTapd = async (id: string) => {
	return await updateTapd(id, { status: STATUS.DRAFT });
};

export const assignTapdToSkpd = async (data: TapdAssignInput) => {
	return await apiPost<{ success: boolean }>(`${API_PATH}/assign-rka-skpd`, data);
};

export const getTapdActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<TapdAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set(ACTIONS);

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as TapdAction);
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
export const getDefaultTapdValues = (data?: Partial<TapdDetail>) => {
	if (!data) {
		return {
			nama: '',
			tahun: new Date().getFullYear(),
			anggota: [{ nip: '', nama: '', jabatan: '' }]
		};
	}

	return {
		nama: data.nama || '',
		tahun: data.tahun || new Date().getFullYear(),
		anggota:
			data.anggota && data.anggota.length > 0
				? data.anggota.map((a) => ({ nip: a.nip, nama: a.nama, jabatan: a.jabatan }))
				: [{ nip: '', nama: '', jabatan: '' }]
	};
};
