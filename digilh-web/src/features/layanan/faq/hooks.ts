import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getFaqDetail, getFaqList } from './service';
import type { FaqListItem, GetFaqListParams, GetOneFaqParams } from './types';

export const useGetFaqList = (
	params?: GetFaqListParams,
	options?: Pick<UseQueryOptions<ResApiWithPagination<FaqListItem>>, 'enabled'>
) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getFaqList(params, signal),
		enabled: options?.enabled ?? true
	});
};

export const useGetFaqDetail = (
	id: string,
	opt?: { enabled?: boolean; params?: GetOneFaqParams }
) => {
	const { enabled = true, params } = opt || {};
	const queryKey = QUERY_KEYS.detail(id);
	return useQuery({
		...opt,
		queryKey: [id, ...queryKey, params],
		queryFn: ({ signal }) => getFaqDetail(id, params, signal),
		enabled: Boolean(id) && enabled
	});
};
