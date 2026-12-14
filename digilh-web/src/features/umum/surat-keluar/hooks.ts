import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getSuratKeluarDetail, getSuratKeluarList } from './service';
import type { GetOneSuratKeluarParams, GetSuratKeluarParams } from './types';

export const useGetSuratKeluarList = (params?: GetSuratKeluarParams) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getSuratKeluarList(params, signal)
	});
};

export const useGetSuratKeluarDetail = (
	id: string,
	params?: GetOneSuratKeluarParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.detail(id);
	return useQuery({
		...opt,
		queryKey: [id, ...queryKey, params],
		queryFn: ({ signal }) => getSuratKeluarDetail(id, params, signal),
		enabled: Boolean(id) && enabled
	});
};
