import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch } from '@/shared/lib/api-client';
import {
	ACCESS_LOG,
	ACTIONS_LOG,
	ACTIONS_LOG_PERMISSION,
	API_LOGS_PATH,
	DISABLED_LOG_ACTIONS,
	type PresensiLogAction
} from '../constants';
import type { PresensiLog, VerificationInput } from '../types';

export const getPresensiLogs = async (
	params?: { pegawaiId?: string; tanggal?: string },
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<PresensiLog>>(API_LOGS_PATH, { signal, params });
};

export const verifyPresensiLog = async (id: string, data: VerificationInput) => {
	return await apiPatch<{ success: boolean }>(`${API_LOGS_PATH}/${id}/verifikasi`, data);
};

export const getPresensiLogDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<PresensiLog>(`${API_LOGS_PATH}/${id}`, { signal });
};

export const deletePresensiLog = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_LOGS_PATH}/${id}`);
};

export const revokePresensiLogVerification = async (id: string) => {
	return await apiDelete<PresensiLog>(`${API_LOGS_PATH}/${id}/verifikasi`);
};

export const getPresensiLogActions = (args: {
	userRole?: string | null;
	status?: number | null;
}): Set<PresensiLogAction> => {
	const { userRole, status } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS_LOG, userRole);
	const actions = new Set<PresensiLogAction>(ACTIONS_LOG);

	actions.delete('editSettings');

	const disabled =
		typeof status === 'number'
			? (DISABLED_LOG_ACTIONS[status] ?? [])
			: Object.values(DISABLED_LOG_ACTIONS).flat();
	for (const action of disabled) {
		if (action) actions.delete(action);
	}

	for (const [action, permission] of Object.entries(ACTIONS_LOG_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as PresensiLogAction);
		}
	}

	return actions;
};

export const getVerificationLabel = (status?: string | number | null) => {
	if (status === undefined || status === null) return '-';
	const statusStr = String(status);
	switch (statusStr) {
		case '20':
		case String(STATUS.APPROVED):
		case 'APPROVED':
			return 'Disetujui';
		case '0':
		case String(STATUS.PENDING):
		case 'PENDING':
			return 'Menunggu Verifikasi';
		case '-20':
		case String(STATUS.REJECTED):
		case 'REJECTED':
			return 'Ditolak';
		case 'AUTO':
			return 'Otomatis';
		default:
			return '-';
	}
};
