import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import {
	apiDelete,
	apiGet,
	apiPatch,
	apiPost,
	apiPut,
	type FetcherConfig
} from '@/shared/lib/api-client';
import {
	ACCESS_PENGATURAN,
	ACTIONS_PENGATURAN,
	ACTIONS_PENGATURAN_PERMISSION,
	API_SETTINGS_PATH,
	DISABLED_PENGATURAN_ACTIONS,
	type PresensiPengaturanAction
} from '../constants';
import type {
	PresensiPengaturan,
	PresensiPengaturanInput,
	PresensiPengaturanWithPegawai,
	SyncPegawaiItem
} from '../types';

export const getPresensiPengaturanList = async (
	params?: FetcherConfig['params'],
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<PresensiPengaturan>>(API_SETTINGS_PATH, {
		signal,
		params
	});
};

export const getPresensiPengaturanDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<PresensiPengaturan>(`/umum/presensi/pengaturan/${id}`, { signal });
};

export const createPresensiPengaturan = async (
	data: PresensiPengaturanInput & { skpdId: string }
) => {
	return await apiPost<PresensiPengaturan>(API_SETTINGS_PATH, data);
};

export const updatePresensiPengaturan = async (
	id: string,
	data: Partial<PresensiPengaturanInput> & { status?: number; tanggalBerakhir?: string }
) => {
	return await apiPatch<PresensiPengaturan>(`${API_SETTINGS_PATH}/${id}`, data);
};

export const deactivatePresensiPengaturan = async (id: string, tanggalBerakhir: string) =>
	updatePresensiPengaturan(id, { status: STATUS.INACTIVE, tanggalBerakhir });

export const activatePresensiPengaturan = async (id: string) =>
	updatePresensiPengaturan(id, { status: STATUS.ACTIVE });

export const draftPresensiPengaturan = async (id: string) =>
	updatePresensiPengaturan(id, { status: STATUS.DRAFT });

export const deletePresensiPengaturan = async (id: string) => {
	return await apiDelete<{ message: string }>(`${API_SETTINGS_PATH}/${id}`);
};

export const getPresensiPengaturanBySkpd = async (skpdId: string, signal?: AbortSignal) => {
	return await apiGet<PresensiPengaturan>(`${API_SETTINGS_PATH}/skpd`, {
		signal,
		params: { skpdId }
	});
};

export const getPresensiPengaturanPegawai = async (id: string, signal?: AbortSignal) => {
	return await apiGet<PresensiPengaturanWithPegawai>(`${API_SETTINGS_PATH}/${id}/pegawai`, {
		signal
	});
};

export const syncPresensiPengaturanPegawai = async (
	id: string,
	data: { presensiPegawai: SyncPegawaiItem[] }
) => {
	return await apiPut<{ message: string }>(`${API_SETTINGS_PATH}/${id}/pegawai`, data);
};

export const getPresensiPengaturanActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<PresensiPengaturanAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS_PENGATURAN, userRole);
	const actions = new Set<PresensiPengaturanAction>(ACTIONS_PENGATURAN);

	const disabled =
		typeof status === 'number'
			? (DISABLED_PENGATURAN_ACTIONS[status] ?? [])
			: Object.values(DISABLED_PENGATURAN_ACTIONS).flat();
	for (const action of disabled) {
		if (action) actions.delete(action);
	}

	for (const [action, permission] of Object.entries(ACTIONS_PENGATURAN_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as PresensiPengaturanAction);
		}
	}

	return actions;
};
