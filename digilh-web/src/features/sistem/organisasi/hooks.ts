import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import { getOrganisasi, getSubOrganisasiDetail, getSubOrganisasiList } from './service';
import type { OrganisasiDetail, SubOrganisasiRow } from './types';

export const useGetOrganisasi = (opt?: Partial<UseQueryOptions<OrganisasiDetail>>) => {
	return useQuery({
		...opt,
		queryKey: QUERY_KEYS.detail(),
		queryFn: ({ signal }) => getOrganisasi({ signal }),
		refetchOnMount: false
	});
};

export const useGetSubOrganisasiList = (
	opt?: Partial<UseQueryOptions<{ items: SubOrganisasiRow[] }>>
) => {
	return useQuery({
		...opt,
		queryKey: QUERY_KEYS.subOrganisasiList(),
		queryFn: ({ signal }) => getSubOrganisasiList(signal)
	});
};

export const useGetSubOrganisasiDetail = (
	id?: string | null,
	opt?: Partial<UseQueryOptions<SubOrganisasiRow>>
) => {
	return useQuery({
		...opt,
		queryKey: QUERY_KEYS.subOrganisasiDetail(id || ''),
		queryFn: ({ signal }) => getSubOrganisasiDetail(id || '', signal),
		enabled: Boolean(id) && (opt?.enabled ?? true)
	});
};
