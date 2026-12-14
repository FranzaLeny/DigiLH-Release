import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getTapdAnggotaList, getTapdDetail, getTapdList } from './service';
import type {
	GetTapdAnggotaParams,
	GetTapdParams,
	TapdAnggota,
	TapdDetail,
	TapdListItem
} from './types';

export const useGetTapdList = (
	params?: GetTapdParams,
	options?: Pick<UseQueryOptions<ResApiWithPagination<TapdListItem>>, 'enabled'>
) => {
	return useQuery({
		queryKey: QUERY_KEYS.list(params),
		queryFn: ({ signal }) => getTapdList(params, signal),
		enabled: options?.enabled ?? true
	});
};

export const useGetTapdDetail = (
	id: string,
	options?: Pick<UseQueryOptions<TapdDetail>, 'enabled'>
) => {
	return useQuery({
		queryKey: QUERY_KEYS.detail(id),
		queryFn: ({ signal }) => getTapdDetail(id, signal),
		enabled: !!id && (options?.enabled ?? true)
	});
};

export const useGetTapdAnggotaList = (
	params?: GetTapdAnggotaParams,
	options?: Pick<UseQueryOptions<ResApiWithPagination<TapdAnggota>>, 'enabled'>
) => {
	return useQuery({
		queryKey: QUERY_KEYS.anggota(params),
		queryFn: ({ signal }) => getTapdAnggotaList(params, signal),
		enabled: options?.enabled ?? true
	});
};
