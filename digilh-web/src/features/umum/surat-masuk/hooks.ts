import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getSuratMasukDetail, getSuratMasukList } from './service';
import type { GetSuratMasukParams } from './types';

export const useGetSuratMasukList = (
	params?: GetSuratMasukParams,
	options?: { enabled?: boolean }
) => {
	const { enabled = true } = options || {};
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getSuratMasukList(params, signal),
		enabled
	});
};

export const useGetSuratMasukDetail = (id: string, opt?: { enabled?: boolean }) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.detail(id);
	return useQuery({
		queryKey,
		queryFn: ({ signal }) => getSuratMasukDetail(id, signal),
		enabled: Boolean(id) && enabled
	});
};
