import { type UndefinedInitialDataOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import {
	getBeritaBySlug,
	getBeritaDetail,
	getBeritaList,
	getHeadlineBerita,
	getKategoriBeritaDetail,
	getKategoriBeritaList,
	getPopularBerita
} from './service';
import type {
	Berita,
	BeritaListItem,
	BeritaQueryFilter,
	GetBeritaListResponse,
	KategoriBerita
} from './types';

export const useGetBeritaList = (
	params?: BeritaQueryFilter,
	options?: Omit<UndefinedInitialDataOptions<GetBeritaListResponse>, 'queryKey' | 'queryFn'>
) => {
	return useQuery({
		...options,
		queryKey: [...QUERY_KEYS.list(), params],
		queryFn: ({ signal }) => getBeritaList(params, signal)
	});
};

export const useGetHeadlineBerita = (
	options?: Omit<UndefinedInitialDataOptions<{ items: BeritaListItem[] }>, 'queryKey' | 'queryFn'>
) => {
	return useQuery({
		...options,
		queryKey: QUERY_KEYS.headline(),
		queryFn: ({ signal }) => getHeadlineBerita(signal)
	});
};

export const useGetPopularBerita = (
	options?: Omit<UndefinedInitialDataOptions<{ items: BeritaListItem[] }>, 'queryKey' | 'queryFn'>
) => {
	return useQuery({
		...options,
		queryKey: QUERY_KEYS.popular(),
		queryFn: ({ signal }) => getPopularBerita(signal)
	});
};

export const useGetBeritaDetail = (
	id?: string,
	options?: Omit<UndefinedInitialDataOptions<Berita>, 'queryKey' | 'queryFn'>
) => {
	return useQuery({
		...options,
		queryKey: QUERY_KEYS.detail(id || ''),
		queryFn: ({ signal }) => getBeritaDetail(id || '', signal),
		enabled: !!id && (options?.enabled ?? true)
	});
};

export const useGetBeritaBySlug = (
	slug?: string,
	options?: Omit<UndefinedInitialDataOptions<Berita>, 'queryKey' | 'queryFn'>
) => {
	return useQuery({
		...options,
		queryKey: QUERY_KEYS.bySlug(slug || ''),
		queryFn: ({ signal }) => getBeritaBySlug(slug || '', signal),
		enabled: !!slug && (options?.enabled ?? true)
	});
};

export const useGetKategoriBeritaList = (
	params?: { status?: number; search?: string; page?: number; limit?: number },
	options?: Omit<
		UndefinedInitialDataOptions<ResApiWithPagination<KategoriBerita>>,
		'queryKey' | 'queryFn'
	>
) => {
	return useQuery({
		...options,
		queryKey: [...QUERY_KEYS.kategori(), params],
		queryFn: ({ signal }) => getKategoriBeritaList(params, signal)
	});
};

export const useGetKategoriBeritaDetail = (
	id?: string,
	options?: Omit<UndefinedInitialDataOptions<KategoriBerita>, 'queryKey' | 'queryFn'>
) => {
	return useQuery({
		...options,
		queryKey: QUERY_KEYS.kategoriDetail(id || ''),
		queryFn: ({ signal }) => getKategoriBeritaDetail(id || '', signal),
		enabled: !!id && (options?.enabled ?? true)
	});
};
