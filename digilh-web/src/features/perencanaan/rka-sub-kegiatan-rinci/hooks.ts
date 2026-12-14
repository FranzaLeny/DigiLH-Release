import { useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import {
	getRkaSubGiatRinciDetail,
	getRkaSubGiatRinciKelList,
	getRkaSubGiatRinciKetList,
	getRkaSubGiatRinciList
} from './service';
import type {
	GetRkaSubGiatRinciKelParams,
	GetRkaSubGiatRinciKetParams,
	GetRkaSubGiatRinciListParams
} from './types';

export const useGetRkaSubGiatRinciList = (
	params: GetRkaSubGiatRinciListParams,
	options?: { enabled?: boolean }
) => {
	const { rkaSubGiatId, ...rest } = params;
	return useQuery({
		queryKey: QUERY_KEYS.list(rkaSubGiatId, rest),
		queryFn: ({ signal }) => getRkaSubGiatRinciList(params, signal),
		enabled: Boolean(rkaSubGiatId) && (options?.enabled ?? true)
	});
};

export const useGetRkaSubGiatRinciDetail = (id?: string) => {
	return useQuery({
		queryKey: QUERY_KEYS.detail(id as string),
		queryFn: ({ signal }) => getRkaSubGiatRinciDetail(id as string, signal),
		enabled: !!id
	});
};

export const useGetRkaSubGiatRinciKelompokList = (
	params: GetRkaSubGiatRinciKelParams,
	options?: { enabled?: boolean }
) => {
	const { rkaSubGiatAktifId, ...rest } = params;
	return useQuery({
		queryKey: QUERY_KEYS.kelompok(rkaSubGiatAktifId, rest),
		queryFn: ({ signal }) => getRkaSubGiatRinciKelList(params, signal),
		enabled: Boolean(rkaSubGiatAktifId) && (options?.enabled ?? true)
	});
};

export const useGetRkaSubGiatRinciKetList = (
	params: GetRkaSubGiatRinciKetParams,
	options?: { enabled?: boolean }
) => {
	const { rkaSubGiatAktifId, ...rest } = params;
	return useQuery({
		queryKey: QUERY_KEYS.keterangan(rkaSubGiatAktifId, rest),
		queryFn: ({ signal }) => getRkaSubGiatRinciKetList(params, signal),
		enabled: Boolean(rkaSubGiatAktifId) && (options?.enabled ?? true)
	});
};
