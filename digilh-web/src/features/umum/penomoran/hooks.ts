import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import {
	getJenisNaskahDetail,
	getJenisNaskahList,
	getPenomoranDetail,
	getPenomoranList
} from './service';
import type { GetJenisNaskahParams, GetOnePenomoranParams, GetPenomoranParams } from './types';

export const useGetPenomoranList = (params?: GetPenomoranParams, opt?: { enabled?: boolean }) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		...opt,
		queryKey: [...queryKey, params] as const,
		queryFn: ({ signal }) => getPenomoranList(params, signal),
		enabled
	});
};

export const useGetJenisNaskahList = (
	params?: GetJenisNaskahParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.jenisNaskahList();
	return useQuery({
		...opt,
		queryKey: [...queryKey, params] as const,
		queryFn: ({ signal }) => getJenisNaskahList(params, signal),
		enabled
	});
};

export const useGetJenisNaskahDetail = (id: string, opt?: { enabled?: boolean }) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.jenisNaskahDetail(id);
	return useQuery({
		...opt,
		queryKey: [id, ...queryKey],
		queryFn: ({ signal }) => getJenisNaskahDetail(id, signal),
		enabled: Boolean(id) && enabled
	});
};

export const useGetPenomoranDetail = (id: string, params?: GetOnePenomoranParams) => {
	const queryKey = QUERY_KEYS.detail(id);
	return useQuery({
		queryKey: [id, ...queryKey, params],
		queryFn: ({ signal }) => getPenomoranDetail(id, params, signal),
		enabled: !!id
	});
};
