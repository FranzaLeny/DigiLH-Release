import { getPermissions } from '@/features/sistem/auth/service';
import { STATUS } from '@/shared/constants/status';
import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '@/shared/lib/api-client';
import { extractKeyFromPresignedUrl } from '@/shared/utils/storage';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	API_PATH,
	type BeritaAction,
	DISABLED_ACTIONS
} from './constants';
import type { OutputBeritaGenerateAiSchema } from './schema';
import type {
	Berita,
	BeritaAiGeneratedResult,
	BeritaCreateInput,
	BeritaListItem,
	BeritaQueryFilter,
	BeritaUpdateInput,
	GetBeritaListResponse,
	KategoriBerita,
	KategoriBeritaInput,
	KategoriBeritaUpdateInput
} from './types';

export const getBeritaList = async (params?: BeritaQueryFilter, signal?: AbortSignal) => {
	return await apiGet<GetBeritaListResponse>(`${API_PATH}`, { signal, params });
};

type HeadlineNews = {
	id: string;
	title: string;
	category: string;
	date: string;
	readTime: string;
	excerpt: string;
	imageUrl: string | null;
	slug: string;
};

export const populateHeadlineNews = (item: BeritaListItem): HeadlineNews => {
	return {
		category: item.kategori?.nama || 'Umum',
		date: item.publishedAt || item.updatedAt,
		excerpt: item.ringkasan,
		id: item.id,
		imageUrl: item.gambarSampul,
		slug: item.slug,
		readTime: item.waktuBaca || '',
		title: item.judul
	};
};

export const getHeadlineBerita = async (signal?: AbortSignal) => {
	return await apiGet<{ items: BeritaListItem[] }>(`${API_PATH}/headline`, { signal });
};

export const getPopularBerita = async (signal?: AbortSignal) => {
	return await apiGet<{ items: BeritaListItem[] }>(`${API_PATH}/popular`, { signal });
};

export const getBeritaBySlug = async (slug: string, signal?: AbortSignal) => {
	return await apiGet<Berita>(`${API_PATH}/slug/${encodeURIComponent(slug)}`, { signal });
};

export const getBeritaDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<Berita>(`${API_PATH}/${id}`, { signal });
};

export const createBerita = async (data: BeritaCreateInput) => {
	return await apiPost<Berita>(`${API_PATH}`, data);
};

export const updateBerita = async (id: string, data: BeritaUpdateInput) => {
	return await apiPatch<Berita>(`${API_PATH}/${id}`, data);
};

export const publishBerita = async (id: string) => updateBerita(id, { status: STATUS.PUBLISHED });

export const archiveBerita = async (id: string) => updateBerita(id, { status: STATUS.ARCHIVED });

export const draftBerita = async (id: string) => updateBerita(id, { status: STATUS.DRAFT });
export const submitBerita = async (id: string) => updateBerita(id, { status: STATUS.PENDING });

export const deleteBerita = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/${id}`);
};

export const uploadBeritaFile = async (url: string, file: File) => {
	await apiPut(url, file, { headers: { 'Content-Type': file.type }, credentials: 'omit' });
	return extractKeyFromPresignedUrl(url);
};

export const getBeritaActions = (args: {
	status?: number | null;
	userRole?: string | null;
}): Set<BeritaAction> => {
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

// --- Kategori Berita ---

export const getKategoriBeritaList = async (
	params?: { status?: number; search?: string; page?: number; limit?: number },
	signal?: AbortSignal
) => {
	return await apiGet<ResApiWithPagination<KategoriBerita>>(`${API_PATH}/kategori`, {
		signal,
		params
	});
};

export const getKategoriBeritaDetail = async (id: string, signal?: AbortSignal) => {
	return await apiGet<KategoriBerita>(`${API_PATH}/kategori/${id}`, { signal });
};

export const createKategoriBerita = async (data: KategoriBeritaInput) => {
	return await apiPost<KategoriBerita>(`${API_PATH}/kategori`, data);
};

export const updateKategoriBerita = async (id: string, data: KategoriBeritaUpdateInput) => {
	return await apiPatch<KategoriBerita>(`${API_PATH}/kategori/${id}`, data);
};

export const deleteKategoriBerita = async (id: string) => {
	return await apiDelete<{ deleted: boolean }>(`${API_PATH}/kategori/${id}`);
};

export const generateBeritaAi = async (data: OutputBeritaGenerateAiSchema) => {
	return await apiPost<BeritaAiGeneratedResult>(`${API_PATH}/generate-ai`, data);
};
