import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getSuratPengantarDetail, getSuratPengantarList } from './service';
import type { GetSuratPengantarParams } from './types';

export const useGetSuratPengantarList = (
	params?: GetSuratPengantarParams,
	opt?: { enabled?: boolean }
) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		...opt,
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getSuratPengantarList(params, signal)
	});
};

export const useGetSuratPengantarDetail = (id: string, opt?: { enabled?: boolean }) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.detail(id);
	return useQuery({
		...opt,
		queryKey: [id, ...queryKey],
		queryFn: ({ signal }) => getSuratPengantarDetail(id, signal),
		enabled: Boolean(id) && enabled
	});
};
