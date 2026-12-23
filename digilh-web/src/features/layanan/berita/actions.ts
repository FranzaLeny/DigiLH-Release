'use server';

import { cacheTag, revalidateTag } from 'next/cache';

import { getServerSession } from '@/features/sistem/auth/actions';
import {
	deleteStorageFileAction,
	getStoragePresignedUrlAction
} from '@/features/sistem/storage/actions';
import { STATUS } from '@/shared/constants/status';
import { cleanStorageKey } from '@/shared/utils/storage';
import { getBeritaBySlug, getBeritaList, getPopularBerita } from './service';
import type { BeritaListItem } from './types';

export const getBeritaImageUploadUrl = async ({ fileType }: { fileType: string }) => {
	try {
		return await getStoragePresignedUrlAction({
			entity: 'berita',
			contentType: fileType,
			data: { tipe: 'berita' }
		});
	} catch {
		return null;
	}
};

export const deleteBeritaImage = async (
	key: string
): Promise<ResApiAction<Record<string, unknown>, { success: boolean; key: string }>> => {
	try {
		const session = await getServerSession();
		if (!session?.user) {
			return {
				error: 'UNAUTHORIZED',
				message: 'Anda harus masuk untuk menghapus file',
				fieldErrors: {},
				formErrors: []
			};
		}
		const cleanedKey = cleanStorageKey(key);
		const result = await deleteStorageFileAction(cleanedKey, 'berita');
		if (!result.success) {
			return {
				error: 'FORBIDDEN',
				message: result.error || 'Gagal menghapus file',
				fieldErrors: {},
				formErrors: []
			};
		}
		return { error: undefined, success: true, key: result.key };
	} catch {
		return {
			error: 'INTERNAL_SERVER_ERROR',
			message: 'Gagal menghapus file',
			fieldErrors: {},
			formErrors: []
		};
	}
};

export const refetchBeritaCache = async (): Promise<
	ResApiAction<Record<string, unknown>, { revalidated: boolean }>
> => {
	try {
		revalidateTag('berita', 'max');
		return { error: undefined, revalidated: true };
	} catch {
		return {
			error: 'INTERNAL_SERVER_ERROR',
			message: 'Gagal merevalidasi cache berita',
			fieldErrors: {},
			formErrors: []
		};
	}
};

export const getServerBeritaBySlug = async (slug: string) => {
	'use cache';
	cacheTag('berita', `berita-${slug}`);
	try {
		return await getBeritaBySlug(slug);
	} catch {
		return null;
	}
};

const SITEMAP_PAGE_LIMIT = 100;
const SITEMAP_MAX_PAGES = 50;

export const getServerBeritaSitemapData = async () => {
	'use cache';
	cacheTag('berita');
	const items: Pick<BeritaListItem, 'slug' | 'updatedAt' | 'publishedAt' | 'createdAt'>[] = [];
	try {
		for (let page = 1; page <= SITEMAP_MAX_PAGES; page++) {
			const res = await getBeritaList({ status: STATUS.PUBLISHED, page, limit: SITEMAP_PAGE_LIMIT });
			const pageItems = res?.items || [];
			items.push(
				...pageItems.map(({ slug, updatedAt, publishedAt, createdAt }) => ({
					slug,
					updatedAt,
					publishedAt,
					createdAt
				}))
			);
			const totalPages = res?.meta?.totalPages;
			if (pageItems.length < SITEMAP_PAGE_LIMIT || (totalPages && page >= totalPages)) break;
		}
	} catch {
		// Kembalikan data yang sudah terkumpul agar sitemap tetap tersedia
	}
	return items;
};

export const getServerBeritaDetailData = async (slug: string) => {
	'use cache';
	cacheTag('berita', `berita-${slug}`);
	const berita = await getServerBeritaBySlug(slug);
	if (!berita) {
		return null;
	}

	const [popularRes, relatedRes] = await Promise.all([
		getPopularBerita().catch(() => ({ items: [] as BeritaListItem[] })),
		getBeritaList({
			status: STATUS.PUBLISHED,
			kategoriId: berita.kategoriId || undefined,
			limit: 4
		}).catch(() => ({ items: [] as BeritaListItem[] }))
	]);

	const popularNews = (popularRes?.items || []).filter((item) => item.id !== berita.id).slice(0, 5);
	let relatedNews = (relatedRes?.items || []).filter((item) => item.id !== berita.id).slice(0, 3);

	if (relatedNews.length === 0) {
		const latestRes = await getBeritaList({ status: STATUS.PUBLISHED, limit: 4 }).catch(() => ({
			items: [] as BeritaListItem[]
		}));
		relatedNews = (latestRes?.items || []).filter((item) => item.id !== berita.id).slice(0, 3);
	}

	return { berita, popularNews, relatedNews };
};
