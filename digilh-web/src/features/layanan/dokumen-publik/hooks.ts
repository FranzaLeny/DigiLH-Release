import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import {
	getDokumenPublikDetail,
	getDokumenPublikList,
	getKategoriDokumenDetail,
	getKategoriDokumenList
} from './service';
import type {
	DokumenPublikDetail,
	DokumenPublikListItem,
	GetDokumenPublikParams,
	GetOneDokumenPublikParams,
	KategoriDokumenRow
} from './types';

export const useGetDokumenPublikList = (
	params?: GetDokumenPublikParams,
	options?: Pick<UseQueryOptions<ResApiWithPagination<DokumenPublikListItem>>, 'enabled'>
) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getDokumenPublikList(params, signal),
		enabled: options?.enabled ?? true
	});
};

export const useGetDokumenPublikDetail = (
	id: string,
	params?: GetOneDokumenPublikParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.detail(id);
	return useQuery<DokumenPublikDetail>({
		...opt,
		queryKey: [id, ...queryKey, params],
		queryFn: ({ signal }) => getDokumenPublikDetail(id, params, signal),
		enabled: Boolean(id) && enabled
	});
};

export const useGetKategoriDokumenList = (
	params?: { status?: number },
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.kategori();
	return useQuery<ResApiWithPagination<KategoriDokumenRow>>({
		...opt,
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getKategoriDokumenList(params, signal),
		enabled
	});
};

export const useGetKategoriDokumenDetail = (id: string, opt?: { enabled?: boolean }) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.kategoriDetail(id);
	return useQuery<KategoriDokumenRow>({
		...opt,
		queryKey: [id, ...queryKey],
		queryFn: ({ signal }) => getKategoriDokumenDetail(id, signal),
		enabled: Boolean(id) && enabled
	});
};
