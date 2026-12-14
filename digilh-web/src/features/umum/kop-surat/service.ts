import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '@/shared/lib/api-client';
import { extractKeyFromPresignedUrl } from '@/shared/utils/storage';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type KopSuratAction
} from './constants';
import type {
	GetKopSuratParams,
	KopSurat,
	KopSuratCreateInput,
	KopSuratListItem,
	KopSuratRow,
	KopSuratUpdateInput
} from './types';

export const getKopSuratList = async (params?: GetKopSuratParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<KopSuratListItem>>(`${API_PATH}`, { signal, params });
};

export const getKopSuratDetail = async (
	{ id, skpdId }: { id: string; skpdId?: string },
	signal?: AbortSignal
) => {
	return await apiGet<KopSurat>(`${API_PATH}/${id}`, { signal, params: { skpdId } });
};

export const createKopSurat = async (data: KopSuratCreateInput) => {
	return await apiPost<KopSuratRow>(`${API_PATH}`, data);
};

export const updateKopSurat = async (id: string, data: KopSuratUpdateInput) => {
	return await apiPatch<KopSuratRow>(`${API_PATH}/${id}`, data);
};

export const deactivateKopSurat = async (id: string) =>
	updateKopSurat(id, { status: STATUS.INACTIVE });

export const activateKopSurat = async (id: string) => updateKopSurat(id, { status: STATUS.ACTIVE });

export const setDefaultKopSurat = async (id: string, skpdId: string | null) =>
	updateKopSurat(id, { isDefault: 1, skpdId });

export const draftKopSurat = async (id: string) => updateKopSurat(id, { status: STATUS.DRAFT });

export const archiveKopSurat = async (id: string) =>
	updateKopSurat(id, { status: STATUS.ARCHIVED });

export const deleteOneKopSurat = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const uploadLogoKopSurat = async (url: string, file: File) => {
	await apiPut(url, file, { headers: { 'Content-Type': file.type }, credentials: 'omit' });
	return extractKeyFromPresignedUrl(url);
};

export const getKopSuratActions = (args: {
	status?: number | null;
	userRole?: string | null;
	isDefault?: number | null;
}): Set<KopSuratAction> => {
	const { status, userRole, isDefault } = args;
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
			actions.delete(action as KopSuratAction);
		}
	}
	if (isDefault) {
		actions.delete('setDefault');
	}
	return actions;
};
