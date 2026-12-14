import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getLayananPublikDetail, getLayananPublikList } from './service';
import type {
	GetLayananPublikParams,
	GetOneLayananPublikParams,
	LayananPublikListItem
} from './types';

export const useGetLayananPublikList = (
	params?: GetLayananPublikParams,
	options?: Pick<UseQueryOptions<ResApiWithPagination<LayananPublikListItem>>, 'enabled'>
) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getLayananPublikList(params, signal),
		enabled: options?.enabled ?? true
	});
};

export const useGetLayananPublikDetail = (
	id: string,
	opt?: { enabled?: boolean; params?: GetOneLayananPublikParams }
) => {
	const { enabled = true, params } = opt || {};
	const queryKey = QUERY_KEYS.detail(id);
	return useQuery({
		...opt,
		queryKey: [id, ...queryKey, params],
		queryFn: ({ signal }) => getLayananPublikDetail(id, params, signal),
		enabled: Boolean(id) && enabled
	});
};
