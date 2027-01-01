import { getPermissions, isAdminRole } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/shared/lib/api-client';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	type PerjalananDinasAction
} from './constants';
import type {
	GeneratePerjalananDinasDariNotaDinasInput,
	GetOnePerjalananDinasParams,
	GetPerjalananDinasParams,
	GetPerjalananDinasRekapParams,
	LaporanPelaksanaItem,
	LaporanPelaksanaParams,
	PelaksanaAktif,
	PerjalananDinas,
	PerjalananDinasCreateInput,
	PerjalananDinasDraftSuggestion,
	PerjalananDinasLaporan,
	PerjalananDinasListItem,
	PerjalananDinasRegisterEntry,
	PerjalananDinasRekapItem,
	PerjalananDinasRow,
	PerjalananDinasUpdateInput
} from './types';

export const getPerjalananDinasList = async (
	params?: GetPerjalananDinasParams,
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<PerjalananDinasListItem>>(`${API_PATH}`, {
		signal,
		params
	});
};

export const getRegisteredPerjalananDinas = async (
	params: { skpdId: string; tahun: number; nomorUrut?: number },
	signal?: AbortSignal
) => {
	return await apiGet<{ items: PerjalananDinasRegisterEntry[] }>(`${API_PATH}/registered`, {
		signal,
		params
	});
};

export const getPerjalananDinasDetail = async (
	id: string,
	params?: GetOnePerjalananDinasParams,
	signal?: AbortSignal
) => {
	return await apiGet<PerjalananDinas>(`${API_PATH}/${id}`, { signal, params });
};

export const getLaporanPerjalananDinas = async (
	id: string,
	params?: { regenerate?: boolean },
	signal?: AbortSignal
) => {
	return await apiPost<PerjalananDinasLaporan>(`${API_PATH}/${id}/laporan`, params, { signal });
};

export const generatePerjalananDinasDariNotaDinas = async (
	data: GeneratePerjalananDinasDariNotaDinasInput
) => {
	return await apiPost<PerjalananDinasDraftSuggestion>(`${API_PATH}/from-nota-dinas`, data);
};

export const createPerjalananDinas = async (data: PerjalananDinasCreateInput) => {
	return await apiPost<PerjalananDinasRow>(`${API_PATH}`, data);
};

export const updatePerjalananDinas = async (id: string, data: PerjalananDinasUpdateInput) => {
	return await apiPatch<PerjalananDinasRow>(`${API_PATH}/${id}`, data);
};

export const deleteOnePerjalananDinas = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const proposePerjalananDinas = async (
	id: string,
	data: { documentType?: 'st' | 'spd'; action?: 'propose' | 'cancel' | 'reject' }
) => {
	return await apiPost<PerjalananDinasRow>(`${API_PATH}/${id}/propose`, data);
};

export const registerPerjalananDinas = async (
	id: string,
	data: { documentType?: 'st' | 'spd'; action?: 'register' | 'unregister' }
) => {
	return await apiPost<PerjalananDinasRow>(`${API_PATH}/${id}/register`, data);
};

export const getLaporanPelaksana = async (
	params?: LaporanPelaksanaParams,
	signal?: AbortSignal
) => {
	return await apiGet<{ items: LaporanPelaksanaItem[] }>(`${API_PATH}/report/pelaksana`, {
		signal,
		params
	});
};

export const getPerjalananDinasRekap = async (
	params: GetPerjalananDinasRekapParams,
	signal?: AbortSignal
) => {
	return await apiGet<{ items: PerjalananDinasRekapItem[] }>(`${API_PATH}/rekap`, {
		signal,
		params
	});
};

export const getManyPelaksana = async (
	params: {
		pegawaiIds?: string | string[];
		tanggalBerangkat?: string;
		tanggalPulang?: string;
		excludeId?: string;
	},
	signal?: AbortSignal
) => {
	return await apiGet<{ items: PelaksanaAktif[] }>(`${API_PATH}/pelaksana`, { signal, params });
};

export const getPerjalananDinasActions = (args: {
	status?: number | null;
	userRole?: string | null;
	withSpd?: number;
	spdStatus?: number | null;
	userId?: string | null;
	createdBy?: string | null;
}): Set<PerjalananDinasAction> => {
	const { status, userRole, withSpd, spdStatus, userId, createdBy } = args;
	if (!userRole) return new Set([]);

	const permissions = getPermissions(ACCESS, userRole);
	const actions = new Set(ACTIONS);
	const disableActions = new Set<PerjalananDinasAction>();

	if (typeof status === 'number') {
		const hasSpd = withSpd === 1;
		const isDraftOrRejected = (s?: number | null) => s === STATUS.DRAFT || s === STATUS.REJECTED;
		const isPendingDoc = (s?: number | null) => s === STATUS.PENDING;
		const isRegisteredDoc = (s?: number | null) => s === STATUS.REGISTERED;

		const hasRegistered = isRegisteredDoc(status) || (hasSpd && isRegisteredDoc(spdStatus));
		const hasPending = isPendingDoc(status) || (hasSpd && isPendingDoc(spdStatus));
		const hasDraftOrRejected = isDraftOrRejected(status) || (hasSpd && isDraftOrRejected(spdStatus));

		if (hasRegistered || hasPending) {
			disableActions.add('edit');
			disableActions.add('delete');
		}
		if (!hasDraftOrRejected) {
			disableActions.add('pending');
		}
		if (!hasPending) {
			disableActions.add('cancel');
			disableActions.add('reject');
		}

		const canRegisterSt = status !== STATUS.REGISTERED;
		const canRegisterSpd = hasSpd && spdStatus !== STATUS.REGISTERED;
		if (!canRegisterSt && !canRegisterSpd) {
			disableActions.add('register');
		}

		const canUnregisterSt = status === STATUS.REGISTERED;
		const canUnregisterSpd = hasSpd && spdStatus === STATUS.REGISTERED;
		if (!canUnregisterSt && !canUnregisterSpd) {
			disableActions.add('unregister');
		}
	} else {
		disableActions.add('edit');
		disableActions.add('delete');
		disableActions.add('register');
		disableActions.add('unregister');
		disableActions.add('pending');
		disableActions.add('cancel');
		disableActions.add('reject');
	}

	disableActions.forEach((action) => actions.delete(action));

	for (const [action, permission] of Object.entries(ACTIONS_PERMISSION)) {
		if (!permissions.has(permission)) {
			actions.delete(action as PerjalananDinasAction);
		}
	}

	const isOwner = Boolean(userId && createdBy && userId === createdBy);
	const isAdmin = isAdminRole(userRole);

	// Pengajuan & pembatalan pengajuan oleh pegawai dan admin_kepegawaian hanya untuk dokumen miliknya sendiri
	if (!isAdmin && !isOwner) {
		actions.delete('pending');
		actions.delete('cancel');
	}

	if (isOwner) {
		if (!disableActions.has('edit')) actions.add('edit');
		if (!disableActions.has('delete')) actions.add('delete');
	}

	return actions;
};
