import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getStandarHargaDetail, getStandarHargaList } from './service';
import type { GetStandarHargaParams } from './types';

export const useStandarHargaList = (
	params?: GetStandarHargaParams,
	options?: { enabled?: boolean }
) => {
	return useQuery({
		queryKey: QUERY_KEYS.list(params),
		queryFn: ({ signal }) => getStandarHargaList(params, signal),
		enabled: options?.enabled
	});
};

export const useStandarHargaDetail = (id?: string) => {
	return useQuery({
		queryKey: QUERY_KEYS.detail(id as string),
		queryFn: ({ signal }) => getStandarHargaDetail(id as string, signal),
		enabled: !!id
	});
};
