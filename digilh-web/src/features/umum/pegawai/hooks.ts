import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getPegawaiDetail, getPegawaiList } from './service';
import type { GetOnePegawaiParams, GetPegawaiParams, PegawaiListItem } from './types';

export const useGetPegawaiList = (
	params?: GetPegawaiParams,
	options?: Pick<UseQueryOptions<ResApiWithPagination<PegawaiListItem>>, 'enabled'>
) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getPegawaiList(params, signal),
		enabled: options?.enabled ?? true
	});
};

export const useGetPegawaiDetail = (
	id: string,
	params?: GetOnePegawaiParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = [...QUERY_KEYS.detail(id), params];
	return useQuery({
		...opt,
		queryKey,
		queryFn: ({ signal }) => getPegawaiDetail(id, params, signal),
		enabled: Boolean(id) && enabled
	});
};

export const useGetPegawaiByUsername = (params?: GetPegawaiParams) => {
	const { data, ...rest } = useGetPegawaiList(params);
	return { ...rest, data: data?.items?.[0] };
};
