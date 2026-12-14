import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getTahapanDetail, getTahapanList } from './service';
import type { GetTahapanParams } from './types';

export const useGetTahapanList = (params?: GetTahapanParams) => {
	return useQuery({
		queryKey: QUERY_KEYS.list(params),
		queryFn: ({ signal }) => getTahapanList(params, signal)
	});
};

export const useGetTahapanDetail = (id: string) => {
	return useQuery({
		queryKey: QUERY_KEYS.detail(id),
		queryFn: ({ signal }) => getTahapanDetail(id, signal),
		enabled: !!id
	});
};
