import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getSuratKeluarAgenda, getSuratMasukAgenda } from './service';
import type { GetSuratKeluarAgendaParams, GetSuratMasukAgendaParams } from './types';

export const useGetSuratKeluarAgenda = (
	params: GetSuratKeluarAgendaParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.suratKeluar();
	return useQuery({
		...opt,
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getSuratKeluarAgenda(params, signal),
		enabled: Boolean(params?.skpdId) && Boolean(params?.tahun) && enabled
	});
};

export const useGetSuratMasukAgenda = (
	params: GetSuratMasukAgendaParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.suratMasuk();
	return useQuery({
		...opt,
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getSuratMasukAgenda(params, signal),
		enabled: Boolean(params?.skpdId) && Boolean(params?.tahun) && enabled
	});
};
