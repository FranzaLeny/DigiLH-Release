import { type UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';

import { getYear } from '@/shared/utils/date';
import { QUERY_KEYS } from './constants';
import { getRkaJadwalActive, getRkaJadwalDetail, getRkaJadwalList } from './service';
import type {
	GetRkaJadwalParams,
	RkaJadwal,
	RkaJadwalActiveParams,
	RkaJadwalListItem
} from './types';

export const useGetRkaJadwalList = (
	params?: GetRkaJadwalParams,
	options?: Omit<UseQueryOptions<ResApiWithPagination<RkaJadwalListItem>>, 'queryFn' | 'queryKey'>
) => {
	return useQuery({
		queryKey: QUERY_KEYS.list(params),
		queryFn: ({ signal }) => getRkaJadwalList(params, signal),
		enabled: options?.enabled,
		...options
	});
};

export const useGetRkaJadwalDetail = (
	id: string,
	options?: Pick<UseQueryOptions<RkaJadwal>, 'enabled'>
) => {
	return useQuery({
		queryKey: QUERY_KEYS.detail(id),
		queryFn: ({ signal }) => getRkaJadwalDetail(id, signal),
		enabled: !!id && options?.enabled
	});
};

export const useRkaSearchParams = () => {
	const searchParams = useSearchParams();
	const tahun = searchParams.get('tahun');
	const skpdId = searchParams.get('skpdId');
	const subSkpdId = searchParams.get('subSkpdId');
	const unitId = searchParams.get('unitId');

	return { tahun: getYear(tahun), skpdId, subSkpdId, unitId };
};

export const useGetRkaJadwalActive = (
	params?: RkaJadwalActiveParams,
	options?: Pick<UseQueryOptions<RkaJadwal>, 'enabled'>
) => {
	return useQuery({
		queryKey: QUERY_KEYS.active(params),
		queryFn: ({ signal }) => getRkaJadwalActive(params, signal),
		enabled: options?.enabled
	});
};
