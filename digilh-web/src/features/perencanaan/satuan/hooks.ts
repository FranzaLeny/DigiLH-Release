import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getSatuanDetail, getSatuanList } from './service';
import type { GetSatuanParams } from './types';

export const useSatuanList = (params?: GetSatuanParams) => {
	return useQuery({
		queryKey: QUERY_KEYS.list(params),
		queryFn: ({ signal }) => getSatuanList(params, signal)
	});
};

export const useSatuanDetail = (id?: string) => {
	return useQuery({
		queryKey: QUERY_KEYS.detail(id as string),
		queryFn: ({ signal }) => getSatuanDetail(id as string, signal),
		enabled: !!id
	});
};
