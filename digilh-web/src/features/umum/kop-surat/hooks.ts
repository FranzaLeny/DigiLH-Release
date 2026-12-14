import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getKopSuratDetail, getKopSuratList } from './service';
import type { GetKopSuratParams, KopSurat } from './types';

export const useGetKopSuratList = (params?: GetKopSuratParams) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getKopSuratList(params, signal)
	});
};

export const useGetKopSuratDetail = (
	params: { id?: string | null; skpdId?: string },
	opt?: Partial<UseQueryOptions<KopSurat | undefined>>
) => {
	const { id, skpdId } = params;
	const { enabled = true, ...rest } = opt || {};
	const queryKey = QUERY_KEYS.detail(params.id || '');
	return useQuery({
		...rest,
		queryKey: [...queryKey],
		queryFn: ({ signal }) => (id ? getKopSuratDetail({ id, skpdId }, signal) : undefined),
		enabled: Boolean(params.id) && enabled
	});
};
