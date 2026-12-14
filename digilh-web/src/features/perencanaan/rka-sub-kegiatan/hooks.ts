import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getRkaSubGiatDetail, getRkaSubGiatList } from './service';
import type { GetRkaSubGiatListParams, RkaSubGiatListItem } from './types';

export const useGetRkaSubGiatList = (
	params: GetRkaSubGiatListParams = {},
	options?: Pick<UseQueryOptions<ResApiWithPagination<RkaSubGiatListItem>>, 'enabled'>
) => {
	return useQuery({
		queryKey: QUERY_KEYS.list(params),
		queryFn: ({ signal }) => getRkaSubGiatList(params, signal),
		...options,
		placeholderData: (previousData) => previousData
	});
};

export const useGetRkaSubGiatDetail = (id = '', enabled = true) => {
	return useQuery({
		queryKey: QUERY_KEYS.detail(id),
		queryFn: ({ signal }) => getRkaSubGiatDetail(id, signal),
		enabled: !!id && enabled
	});
};
