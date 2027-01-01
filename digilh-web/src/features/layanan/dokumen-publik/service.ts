import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACCESS_KATEGORI,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type DokumenPublikAction,
	KATEGORI_ACTIONS,
	KATEGORI_ACTIONS_PERMISSION,
	type KategoriDokumenAction
} from './constants';
import type {
	DokumenPublikCreateInput,
	DokumenPublikDetail,
	DokumenPublikListItem,
	DokumenPublikRow,
	DokumenPublikUpdateInput,
	GetDokumenPublikParams,
	GetOneDokumenPublikParams,
	KategoriDokumenInput,
	KategoriDokumenRow,
	KategoriDokumenUpdateInput
} from './types';

export const getDokumenPublikList = async (
	params?: GetDokumenPublikParams,
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<DokumenPublikListItem>>(`${API_PATH}`, {
		signal,
		params
	});
};

export const getDokumenPublikDetail = async (
	id: string,
	params?: GetOneDokumenPublikParams,
	signal?: AbortSignal
) => {
	return await apiGet<DokumenPublikDetail>(`${API_PATH}/${id}`, { signal, params });
};

export const createDokumenPublik = async (data: DokumenPublikCreateInput) => {
	return await apiPost<DokumenPublikRow>(`${API_PATH}`, data);
};

export const updateDokumenPublik = async (id: string, data: DokumenPublikUpdateInput) => {
	return await apiPatch<DokumenPublikRow>(`${API_PATH}/${id}`, data);
};

export const publishDokumenPublik = async (id: string) =>
	updateDokumenPublik(id, { status: STATUS.PUBLISHED });

export const archiveDokumenPublik = async (id: string) =>
	updateDokumenPublik(id, { status: STATUS.ARCHIVED });

export const draftDokumenPublik = async (id: string) =>
	updateDokumenPublik(id, { status: STATUS.DRAFT });

export const deleteDokumenPublik = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const getDokumenPublikActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<DokumenPublikAction> => {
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

	for (const action of ACTIONS) {
		const permission = ACTIONS_PERMISSION[action];
		if (permission && !permissions.has(permission)) {
			actions.delete(action);
		}
	}

	return actions;
};

export const getKategoriDokumenActions = ({
	userRole
}: {
	userRole?: string | null;
}): Set<KategoriDokumenAction> => {
	const actions = new Set<KategoriDokumenAction>();
	if (!userRole) return actions;

	const permissions = getPermissions(ACCESS_KATEGORI, userRole);
	for (const action of KATEGORI_ACTIONS) {
		if (permissions.has(KATEGORI_ACTIONS_PERMISSION[action])) {
			actions.add(action);
		}
	}

	return actions;
};

// --- Kategori Dokumen ---

export const getKategoriDokumenList = async (
	params?: { status?: number },
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<KategoriDokumenRow>>(`${API_PATH}/kategori`, {
		signal,
		params
	});
};

export const getKategoriDokumenDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<KategoriDokumenRow>(`${API_PATH}/kategori/${id}`, { signal });
};

export const createKategoriDokumen = async (data: KategoriDokumenInput) => {
	return await apiPost<KategoriDokumenRow>(`${API_PATH}/kategori`, data);
};

export const updateKategoriDokumen = async (id: string, data: KategoriDokumenUpdateInput) => {
	return await apiPatch<KategoriDokumenRow>(`${API_PATH}/kategori/${id}`, data);
};

export const deleteKategoriDokumen = async (id: string) => {
	return await apiDelete<{ id: string }>(`${API_PATH}/kategori/${id}`);
};
