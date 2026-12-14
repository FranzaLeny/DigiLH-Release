import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getSuratKlasifikasiDetail, getSuratKlasifikasiList } from './service';
import type { GetOneSuratKlasifikasiParams, GetSuratKlasifikasiParams } from './types';

export const useGetSuratKlasifikasiList = (
	params?: GetSuratKlasifikasiParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		...opt,
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getSuratKlasifikasiList(params, signal),
		enabled: enabled
	});
};

export const useGetSuratKlasifikasiDetail = (
	id: string,
	params?: GetOneSuratKlasifikasiParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.detail(id);
	return useQuery({
		...opt,
		queryKey: [id, ...queryKey, params],
		queryFn: ({ signal }) => getSuratKlasifikasiDetail(id, params, signal),
		enabled: Boolean(id) && enabled
	});
};
