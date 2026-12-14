import { getPermissions } from '@/features/sistem/auth/service';
import type { PenomoranKategori } from '@/features/umum/penomoran/types';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type SuratKlasifikasiAction
} from './constants';
import type {
	GetOneSuratKlasifikasiParams,
	GetSuratKlasifikasiParams,
	SuratKlasifikasi,
	SuratKlasifikasiCreateInput,
	SuratKlasifikasiListItem,
	SuratKlasifikasiRow,
	SuratKlasifikasiUpdateInput
} from './types';

export const getSuratKlasifikasiList = async (
	params?: GetSuratKlasifikasiParams,
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<SuratKlasifikasiListItem>>(`${API_PATH}`, {
		signal,
		params
	});
};

export const getSuratKlasifikasiDetail = async (
	id: string,
	params?: GetOneSuratKlasifikasiParams,
	signal?: AbortSignal
) => {
	return await apiGet<SuratKlasifikasi>(`${API_PATH}/${id}`, { signal, params });
};

export const createSuratKlasifikasi = async (data: SuratKlasifikasiCreateInput) => {
	return await apiPost<SuratKlasifikasiRow>(`${API_PATH}`, data);
};

export const updateSuratKlasifikasi = async (id: string, data: SuratKlasifikasiUpdateInput) => {
	return await apiPatch<SuratKlasifikasiRow>(`${API_PATH}/${id}`, data);
};

export const deactivateSuratKlasifikasi = async (id: string) =>
	updateSuratKlasifikasi(id, { status: STATUS.INACTIVE });

export const lockSuratKlasifikasi = async (id: string) =>
	updateSuratKlasifikasi(id, { status: STATUS.LOCKED });

export const activateSuratKlasifikasi = async (id: string) =>
	updateSuratKlasifikasi(id, { status: STATUS.ACTIVE });

export const draftSuratKlasifikasi = async (id: string) =>
	updateSuratKlasifikasi(id, { status: STATUS.DRAFT });

export const archiveSuratKlasifikasi = async (id: string) =>
	updateSuratKlasifikasi(id, { status: STATUS.ARCHIVED });

export const setKategoriSuratKlasifikasi = async (id: string, kategori: PenomoranKategori[]) =>
	updateSuratKlasifikasi(id, { kategori });

export const deleteOneSuratKlasifikasi = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const getSuratKlasifikasiActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<SuratKlasifikasiAction> => {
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
			actions.delete(action as SuratKlasifikasiAction);
		}
	}

	return actions;
};
