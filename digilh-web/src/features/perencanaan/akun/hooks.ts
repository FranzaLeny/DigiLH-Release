import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getAkunPerencanaanDetail, getAkunPerencanaanList } from './service';
import type { GetAkunPerencanaanParams, GetOneAkunPerencanaanParams } from './types';

export const useGetAkunPerencanaanList = (
	params?: GetAkunPerencanaanParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	return useQuery({
		...opt,
		queryKey: QUERY_KEYS.list(params),
		queryFn: ({ signal }) => getAkunPerencanaanList(params, signal),
		enabled: Boolean(params?.tahun) && enabled
	});
};

export const useGetAkunPerencanaanDetail = (
	id: string,
	params?: GetOneAkunPerencanaanParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	return useQuery({
		...opt,
		queryKey: QUERY_KEYS.detail(id),
		queryFn: ({ signal }) => getAkunPerencanaanDetail(id, params, signal),
		enabled: Boolean(id) && enabled
	});
};
