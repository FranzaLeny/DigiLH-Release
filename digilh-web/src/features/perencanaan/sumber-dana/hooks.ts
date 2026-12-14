import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getSumberDanaDetail, getSumberDanaList } from './service';
import type { GetSumberDanaParams } from './types';

export const useSumberDanaList = (params?: GetSumberDanaParams) => {
	return useQuery({
		queryKey: QUERY_KEYS.list(params),
		queryFn: ({ signal }) => getSumberDanaList(params, signal)
	});
};

export const useSumberDanaDetail = (id?: string) => {
	return useQuery({
		queryKey: QUERY_KEYS.detail(id as string),
		queryFn: ({ signal }) => getSumberDanaDetail(id as string, signal),
		enabled: !!id
	});
};
