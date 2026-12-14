import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import { QUERY_KEYS } from './constants';
import {
	getLaporanPelaksana,
	getLaporanPerjalananDinas,
	getManyPelaksana,
	getPerjalananDinasDetail,
	getPerjalananDinasList,
	getPerjalananDinasRekap,
	getRegisteredPerjalananDinas
} from './service';
import type {
	GenerateLaporanParams,
	GetOnePerjalananDinasParams,
	GetPerjalananDinasParams,
	GetPerjalananDinasRekapParams,
	LaporanPelaksanaParams,
	PelaksanaAktif,
	PerjalananDinasListItem
} from './types';

export const useGetPerjalananDinasList = (
	params?: GetPerjalananDinasParams,
	options?: Pick<UseQueryOptions<ResApiWithPagination<PerjalananDinasListItem>>, 'enabled'>
) => {
	const queryKey = QUERY_KEYS.list();
	return useQuery({
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getPerjalananDinasList(params, signal),
		enabled: options?.enabled ?? true
	});
};

export const useGetPerjalananDinasDetail = (
	id: string,
	params?: GetOnePerjalananDinasParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.detail(id);
	return useQuery({
		...opt,
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getPerjalananDinasDetail(id, params, signal),
		enabled: Boolean(id) && enabled
	});
};

export const useGetLaporanPerjalananDinas = (
	id: string,
	params?: GenerateLaporanParams | (() => GenerateLaporanParams),
	opt?: { enabled?: boolean; staleTime?: number }
) => {
	const { enabled = true, ...restOpt } = opt || {};
	const queryKey = QUERY_KEYS.laporan(id);
	return useQuery({
		...restOpt,
		queryKey,
		queryFn: ({ signal }) => {
			const resolvedParams = typeof params === 'function' ? params() : params;
			return getLaporanPerjalananDinas(id, resolvedParams, signal);
		},
		enabled: Boolean(id) && enabled
	});
};

export const useGetLaporanPelaksana = (
	params: LaporanPelaksanaParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.laporanPelaksana();
	return useQuery({
		...opt,
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getLaporanPelaksana(params, signal),
		enabled: Boolean(params?.tanggalMulai) && Boolean(params?.tanggalAkhir) && enabled
	});
};

export const useGetManyPelaksana = (
	params: {
		pegawaiIds?: string | string[];
		tanggalBerangkat?: string;
		tanggalPulang?: string;
		excludeId?: string;
	},
	opt?: Pick<
		UseQueryOptions<{ items: PelaksanaAktif[] }>,
		'enabled' | 'refetchOnMount' | 'refetchOnWindowFocus'
	>
) => {
	const queryKey = [...QUERY_KEYS.all, 'getManyPelaksana', params];
	return useQuery({ ...opt, queryKey, queryFn: ({ signal }) => getManyPelaksana(params, signal) });
};

export const useGetRegisteredPerjalananDinas = (
	params: { skpdId: string; tahun: number; nomorUrut?: number },
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.registered();
	return useQuery({
		...opt,
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getRegisteredPerjalananDinas(params, signal),
		enabled: Boolean(params?.skpdId) && Boolean(params?.tahun) && enabled
	});
};

export const useGetPerjalananDinasRekap = (
	params: GetPerjalananDinasRekapParams,
	opt?: { enabled?: boolean }
) => {
	const { enabled = true } = opt || {};
	const queryKey = QUERY_KEYS.rekap();
	return useQuery({
		...opt,
		queryKey: [...queryKey, params],
		queryFn: ({ signal }) => getPerjalananDinasRekap(params, signal),
		enabled: Boolean(params?.skpdId) && Boolean(params?.tahun) && enabled
	});
};
