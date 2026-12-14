import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getKinerjaDetail, getKinerjaList } from './service';
import type { GetKinerjaParams, GetOneKinerjaParams, KinerjaListItem } from './types';

export const useGetKinerjaList = (
	params?: GetKinerjaParams,
	options?: Pick<UseQueryOptions<ResApiWithPagination<KinerjaListItem>>, 'enabled'>
) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getKinerjaList(params, signal),
		enabled: options?.enabled ?? true
	});
};

export const useGetKinerjaDetail = (
	id: string,
	opt?: { enabled?: boolean; params?: GetOneKinerjaParams }
) => {
	const { enabled = true, params } = opt || {};
	const queryKey = QUERY_KEYS.detail(id);
	return useQuery({
		...opt,
		queryKey: [id, ...queryKey, params],
		queryFn: ({ signal }) => getKinerjaDetail(id, params, signal),
		enabled: Boolean(id) && enabled
	});
};
