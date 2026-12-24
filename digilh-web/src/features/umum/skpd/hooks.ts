import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getSkpdDetail, getSkpdList, getSkpdPrerequisites } from './service';
import type { GetOneSkpdParams, GetSkpdParams } from './types';

export const useGetSkpdList = (params?: GetSkpdParams) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getSkpdList(params, signal)
	});
};

export const useGetSkpdDetail = (
	id: string,

	opt?: { enabled?: boolean; params?: GetOneSkpdParams }
) => {
	const { enabled = true, params } = opt || {};
	const queryKey = QUERY_KEYS.detail(id);
	return useQuery({
		...opt,
		queryKey: [id, ...queryKey, params],
		queryFn: ({ signal }) => getSkpdDetail(id, params, signal),
		enabled: Boolean(id) && enabled
	});
};

export const useGetSkpdPrerequisites = (
	id?: string | null,
	params?: { tahun?: number },
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = id ? QUERY_KEYS.detail(id) : QUERY_KEYS.all;
	return useQuery({
		queryKey: ['prerequisites', ...queryKey, params],
		queryFn: ({ signal }) => getSkpdPrerequisites(id as string, params, signal),
		enabled: Boolean(id) && enabled
	});
};
