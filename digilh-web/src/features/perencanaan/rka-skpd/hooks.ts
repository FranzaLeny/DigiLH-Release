import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getRkaSkpdDetail, getRkaSkpdList } from './service';
import type { GetRkaSkpdParams, RkaSkpdDetail, RkaSkpdListItem } from './types';

export const useGetRkaSkpdList = (
	params: GetRkaSkpdParams,
	options?: Pick<UseQueryOptions<ResApiWithPagination<RkaSkpdListItem>>, 'enabled'>
) => {
	return useQuery({
		queryKey: QUERY_KEYS.list(params),
		queryFn: ({ signal }) => getRkaSkpdList(params, signal),
		enabled:
			(params.jadwalId !== undefined && params.jadwalId !== '' && (options?.enabled ?? true)) ||
			options?.enabled === true
	});
};

export const useGetRkaSkpdDetail = (
	id: string,
	options?: Pick<UseQueryOptions<RkaSkpdDetail>, 'enabled'>
) => {
	return useQuery({
		queryKey: QUERY_KEYS.detail(id),
		queryFn: ({ signal }) => getRkaSkpdDetail(id, signal),
		enabled: !!id && options?.enabled
	});
};
