import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '@/shared/lib/api-client';
import { formatPlainDate } from '@/shared/utils/date';
import { extractKeyFromPresignedUrl } from '@/shared/utils/storage';
import { deleteBuktiPengaduan } from './actions';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	DISABLED_ACTIONS,
	INITIAL_DEFAULT_VALUES,
	INITIAL_DEFAULT_VALUES_EXAMPLE,
	type PengaduanAction
} from './constants';
import type {
	GetOnePengaduanParams,
	GetPengaduanParams,
	Pengaduan,
	PengaduanCreateInput,
	PengaduanListItem,
	PengaduanRow,
	PengaduanUpdateInput
} from './types';

export const getPengaduanList = async (params?: GetPengaduanParams, signal?: AbortSignal) => {
	return await apiGet<ResApiWithPagination<PengaduanListItem>>(`${API_PATH}`, { signal, params });
};

export const getPengaduanDetail = async (
	id: string,
	params?: GetOnePengaduanParams,
	signal?: AbortSignal
) => {
	return await apiGet<Pengaduan>(`${API_PATH}/${id}`, { signal, params });
};

export const createPengaduan = async (data: PengaduanCreateInput) => {
	return await apiPost<PengaduanRow>(`${API_PATH}`, data);
};

export const updatePengaduan = async (id: string, data: PengaduanUpdateInput) => {
	return await apiPatch<PengaduanRow>(`${API_PATH}/${id}`, data);
};

export const deleteOnePengaduan = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const uploadBuktiPengaduan = async (url: string, file: File) => {
	await apiPut(url, file, { headers: { 'Content-Type': file.type }, credentials: 'omit' });
	return extractKeyFromPresignedUrl(url);
};

export const publishPengaduan = (id: string) => updatePengaduan(id, { status: STATUS.PUBLISHED });

export const archivePengaduan = (id: string) => updatePengaduan(id, { status: STATUS.ARCHIVED });

export const restorePengaduan = (id: string) => updatePengaduan(id, { status: STATUS.DRAFT });

export const deletePengaduan = async (
	id: string,
	data: { buktiKejadian: string | null; buktiTindakan: string | null }
) => {
	const result = await deleteOnePengaduan(id);
	const buktiPath = [
		...(data.buktiKejadian?.split(',').filter(Boolean) || []),
		...(data.buktiTindakan?.split(',').filter(Boolean) || [])
	];
	if (buktiPath.length > 0) {
		await deleteBuktiPengaduan(buktiPath).catch(() => {});
	}
	return result;
};

export const getPengaduanActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<PengaduanAction> => {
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
		if (permission && !permissions.has(permission)) {
			actions.delete(action as PengaduanAction);
		}
	}

	return actions;
};

export const getDefaultPengaduanValues = (data?: Partial<Pengaduan>) => {
	if (!data) {
		return process.env.NODE_ENV === 'development'
			? INITIAL_DEFAULT_VALUES_EXAMPLE
			: INITIAL_DEFAULT_VALUES;
	}

	return {
		...INITIAL_DEFAULT_VALUES,
		...data,
		status: data.status && data.status > STATUS.ACCEPTED ? data.status : STATUS.ACCEPTED,
		waktuTindakan: data.waktuTindakan || new Date().toTimeString().slice(0, 5),
		tanggalTindakan: data.tanggalTindakan || formatPlainDate(new Date()),
		jenisTindakan: data.jenisTindakan || null,
		uraianTindakan: data.uraianTindakan || null,
		namaPenerima: data.namaPenerima || '',
		jabatanPenerima: data.jabatanPenerima || '',
		nipPenerima: data.nipPenerima || undefined,
		alamatTerlapor: data.alamatTerlapor || null,
		teleponTerlapor: data.teleponTerlapor || null,
		images: []
	};
};
