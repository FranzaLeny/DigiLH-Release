import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getLabTitikPantauDetail, getLabTitikPantauList } from './service';
import type { GetLabTitikPantauListParams, LabTitikPantauListItem } from './types';

export const useLabTitikPantauList = (
	params?: GetLabTitikPantauListParams,
	options?: Pick<UseQueryOptions<ResApiWithPagination<LabTitikPantauListItem>>, 'enabled'>
) => {
	return useQuery({
		queryKey: params ? [...QUERY_KEYS.list(), params] : QUERY_KEYS.list(),
		queryFn: ({ signal }) => getLabTitikPantauList(params, signal),
		enabled: options?.enabled ?? true
	});
};

export const useGetLabTitikPantauList = useLabTitikPantauList;
export const useLabTitikPantauListQuery = useLabTitikPantauList;

export const useLabTitikPantauDetail = (id?: string) => {
	return useQuery({
		queryKey: QUERY_KEYS.detail(id as string),
		queryFn: ({ signal }) => getLabTitikPantauDetail(id as string, signal),
		enabled: !!id
	});
};

export const useGetLabTitikPantauDetail = useLabTitikPantauDetail;
export const useLabTitikPantauDetailQuery = useLabTitikPantauDetail;
