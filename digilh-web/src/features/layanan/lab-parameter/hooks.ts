import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getLabParameterDetail, getLabParameterList } from './service';
import type { GetLabParameterParams } from './types';

export const useLabParameterList = (params?: GetLabParameterParams) => {
	return useQuery({
		queryKey: params ? [...QUERY_KEYS.list(), params] : QUERY_KEYS.list(),
		queryFn: ({ signal }) => getLabParameterList(params, signal)
	});
};

export const useGetLabParameterList = useLabParameterList;
export const useLabParameterListQuery = useLabParameterList;

export const useLabParameterDetail = (id?: string) => {
	return useQuery({
		queryKey: QUERY_KEYS.detail(id as string),
		queryFn: ({ signal }) => getLabParameterDetail(id as string, signal),
		enabled: !!id
	});
};

export const useGetLabParameterDetail = useLabParameterDetail;
export const useLabParameterDetailQuery = useLabParameterDetail;
