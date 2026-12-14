import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	type PangkatGolonganAction
} from './constants';
import type {
	GetOnePangkatGolonganParams,
	GetPangkatGolonganParams,
	PangkatGolongan,
	PangkatGolonganCreateInput,
	PangkatGolonganListItem,
	PangkatGolonganRow,
	PangkatGolonganUpdateInput
} from './types';

export const getPangkatGolonganList = async (
	params?: GetPangkatGolonganParams,
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<PangkatGolonganListItem>>(`${API_PATH}`, {
		signal,
		params
	});
};

export const getPangkatGolonganDetail = async (
	kode: string,
	params?: GetOnePangkatGolonganParams,
	signal?: AbortSignal
) => {
	return await apiGet<PangkatGolongan>(`${API_PATH}/${kode}`, { signal, params });
};

export const createPangkatGolongan = async (data: PangkatGolonganCreateInput) => {
	return await apiPost<PangkatGolonganRow>(`${API_PATH}`, data);
};

export const updatePangkatGolongan = async (kode: string, data: PangkatGolonganUpdateInput) => {
	return await apiPatch<PangkatGolonganRow>(`${API_PATH}/${kode}`, data);
};

export const deactivatePangkatGolongan = async (kode: string) =>
	updatePangkatGolongan(kode, { status: STATUS.INACTIVE });

export const lockPangkatGolongan = async (kode: string) =>
	updatePangkatGolongan(kode, { status: STATUS.LOCKED });

export const activatePangkatGolongan = async (kode: string) =>
	updatePangkatGolongan(kode, { status: STATUS.ACTIVE });

export const draftPangkatGolongan = async (kode: string) =>
	updatePangkatGolongan(kode, { status: STATUS.DRAFT });

export const archivePangkatGolongan = async (kode: string) =>
	updatePangkatGolongan(kode, { status: STATUS.ARCHIVED });

export const deleteOnePangkatGolongan = async (kode: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${kode}`);
};

export const getPangkatGolonganActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<PangkatGolonganAction> => {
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
			actions.delete(action as PangkatGolonganAction);
		}
	}

	return actions;
};
