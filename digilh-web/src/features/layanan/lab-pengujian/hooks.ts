import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import {
	getParameterLookupList,
	getPengujianDetail,
	getPengujianList,
	getPermohonanLookupList,
	getTitikPantauLookupList
} from './service';
import type {
	GetLabPengujianParams,
	LabPengujianDetailData,
	LabPengujianRow,
	ParameterLookupItem,
	PermohonanLookupItem,
	TitikPantauLookupItem
} from './types';

export const usePengujianList = (
	params?: GetLabPengujianParams,
	options?: Pick<UseQueryOptions<ResApiWithPagination<LabPengujianRow>>, 'enabled'>
) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: params ? [...queryKey, params] : queryKey,
		queryFn: ({ signal }) => getPengujianList(params, signal),
		enabled: options?.enabled ?? true
	});
};

export const usePengujianDetail = (id: string, opt?: { enabled?: boolean }) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.detail(id);
	return useQuery<LabPengujianDetailData>({
		queryKey,
		queryFn: ({ signal }) => getPengujianDetail(id, signal),
		enabled: Boolean(id) && enabled
	});
};

export const useParameterLookup = (
	params?: { search?: string; status?: number; limit?: number },
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.parameters();
	return useQuery<ResApiWithPagination<ParameterLookupItem>>({
		queryKey: params ? [...queryKey, params] : queryKey,
		queryFn: ({ signal }) => getParameterLookupList(params, signal),
		enabled
	});
};

export const useTitikPantauLookup = (
	params?: { search?: string; status?: number; limit?: number },
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.titikPantau();
	return useQuery<ResApiWithPagination<TitikPantauLookupItem>>({
		queryKey: params ? [...queryKey, params] : queryKey,
		queryFn: ({ signal }) => getTitikPantauLookupList(params, signal),
		enabled
	});
};

export const usePermohonanLookup = (
	params?: { search?: string; status?: number; limit?: number },
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.permohonan();
	return useQuery<ResApiWithPagination<PermohonanLookupItem>>({
		queryKey: params ? [...queryKey, params] : queryKey,
		queryFn: ({ signal }) => getPermohonanLookupList(params, signal),
		enabled
	});
};

// Aliases for compatibility
export const useGetPengujianList = usePengujianList;
export const useGetPengujianDetail = usePengujianDetail;
export const useGetParameterLookup = useParameterLookup;
export const useGetTitikPantauLookup = useTitikPantauLookup;
export const useGetPermohonanLookup = usePermohonanLookup;
