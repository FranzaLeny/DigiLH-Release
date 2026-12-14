import { type UseQueryOptions, useQuery } from '@tanstack/react-query';

import type { FetcherConfig, FetcherError } from '@/shared/lib/api-client';
import { QUERY_KEYS } from './constants';
import {
	getPresensiAbsenDetail,
	getPresensiAbsenList,
	getPresensiHariLiburDetail,
	getPresensiHariLiburList,
	getPresensiLogDetail,
	getPresensiLogs,
	getPresensiPengaturanBySkpd,
	getPresensiPengaturanDetail,
	getPresensiPengaturanList,
	getPresensiPengaturanPegawai,
	getPresensiReportBulanan,
	getPresensiReportHarian
} from './service';
import type {
	PresensiAbsen,
	PresensiAbsenDetail,
	PresensiHariLibur,
	PresensiHariLiburDetail,
	PresensiLog,
	PresensiPengaturan,
	PresensiPengaturanWithPegawai,
	PresensiReportBulanan,
	PresensiReportHarian
} from './types';

export const useGetPresensiLogs = (
	params?: { pegawaiId?: string; tanggal?: string },
	options?: Omit<UseQueryOptions<ResApiWithPagination<PresensiLog>>, 'queryKey' | 'queryFn'>
) => {
	return useQuery<ResApiWithPagination<PresensiLog>>({
		...options,
		queryKey: [...QUERY_KEYS.logs(), params],
		queryFn: ({ signal }) => getPresensiLogs(params, signal)
	});
};

export const useGetPresensiLogDetail = (
	id: string,
	options?: Omit<UseQueryOptions<PresensiLog>, 'queryKey' | 'queryFn'>
) => {
	return useQuery<PresensiLog>({
		...options,
		queryKey: QUERY_KEYS.logsDetail(id),
		queryFn: ({ signal }) => getPresensiLogDetail(id, signal),
		enabled: Boolean(id) && (options?.enabled ?? true)
	});
};

export const useGetPresensiPengaturanList = (
	params?: FetcherConfig['params'],
	options?: Pick<UseQueryOptions<ResApiWithPagination<PresensiPengaturan>>, 'enabled'>
) => {
	return useQuery<ResApiWithPagination<PresensiPengaturan>>({
		queryKey: [...QUERY_KEYS.settingsList(), params],
		queryFn: ({ signal }) => getPresensiPengaturanList(params, signal),
		enabled: options?.enabled ?? true
	});
};

export const useGetPresensiPengaturanDetail = (
	id: string,
	options?: Pick<UseQueryOptions<PresensiPengaturan>, 'enabled'>
) => {
	return useQuery<PresensiPengaturan>({
		queryKey: QUERY_KEYS.settingsDetail(id),
		queryFn: ({ signal }) => getPresensiPengaturanDetail(id, signal),
		enabled: Boolean(id) && (options?.enabled ?? true)
	});
};

export const useGetPresensiPengaturanBySkpd = (
	skpdId: string,
	options?: Pick<UseQueryOptions<PresensiPengaturan | null>, 'enabled'>
) => {
	return useQuery<PresensiPengaturan | null>({
		queryKey: QUERY_KEYS.settingsSkpd(skpdId),
		queryFn: ({ signal }) => getPresensiPengaturanBySkpd(skpdId, signal),
		enabled: Boolean(skpdId) && (options?.enabled ?? true)
	});
};

export const useGetPresensiPengaturanPegawai = (
	id: string,
	options?: Pick<UseQueryOptions<PresensiPengaturanWithPegawai>, 'enabled'>
) => {
	return useQuery<PresensiPengaturanWithPegawai>({
		queryKey: QUERY_KEYS.settingsPegawai(id),
		queryFn: ({ signal }) => getPresensiPengaturanPegawai(id, signal),
		enabled: Boolean(id) && (options?.enabled ?? true)
	});
};

export const useGetPresensiHariLiburList = (
	params?: FetcherConfig['params'],
	options?: Omit<UseQueryOptions<ResApiWithPagination<PresensiHariLibur>>, 'queryKey' | 'queryFn'>
) => {
	return useQuery<ResApiWithPagination<PresensiHariLibur>>({
		...options,
		queryKey: [...QUERY_KEYS.hariLiburList(), params],
		queryFn: ({ signal }) => getPresensiHariLiburList(params, signal)
	});
};

export const useGetPresensiHariLiburDetail = (
	id: string,
	options?: Omit<UseQueryOptions<PresensiHariLiburDetail>, 'queryKey' | 'queryFn'>
) => {
	return useQuery<PresensiHariLiburDetail>({
		...options,
		queryKey: QUERY_KEYS.hariLiburDetail(id),
		queryFn: ({ signal }) => getPresensiHariLiburDetail(id, signal),
		enabled: Boolean(id) && (options?.enabled ?? true)
	});
};

export const useGetPresensiAbsenList = (
	params?: FetcherConfig['params'],
	options?: Omit<UseQueryOptions<ResApiWithPagination<PresensiAbsen>>, 'queryKey' | 'queryFn'>
) => {
	return useQuery<ResApiWithPagination<PresensiAbsen>>({
		...options,
		queryKey: [...QUERY_KEYS.absenList(), params],
		queryFn: ({ signal }) => getPresensiAbsenList(params, signal)
	});
};

export const useGetPresensiAbsenDetail = (
	id: string,
	options?: Omit<UseQueryOptions<PresensiAbsenDetail>, 'queryKey' | 'queryFn'>
) => {
	return useQuery<PresensiAbsenDetail>({
		...options,
		queryKey: QUERY_KEYS.absenDetail(id),
		queryFn: ({ signal }) => getPresensiAbsenDetail(id, signal),
		enabled: Boolean(id) && (options?.enabled ?? true)
	});
};

export const useGetPresensiReportHarian = (
	params: { skpdId?: string; pengaturanId?: string; tanggal?: string },
	options?: Pick<UseQueryOptions<PresensiReportHarian, FetcherError>, 'enabled'>
) => {
	return useQuery<PresensiReportHarian, FetcherError>({
		queryKey: [...QUERY_KEYS.reportHarian(), params],
		queryFn: ({ signal }) => getPresensiReportHarian(params, signal),
		enabled: options?.enabled ?? true
	});
};

export const useGetPresensiReportBulanan = (
	params: {
		skpdId?: string;
		pengaturanId?: string;
		bulan?: number;
		tahun?: number;
		pegawaiId?: string;
	},
	options?: Pick<UseQueryOptions<PresensiReportBulanan, FetcherError>, 'enabled'>
) => {
	return useQuery<PresensiReportBulanan, FetcherError>({
		queryKey: [...QUERY_KEYS.reportBulanan(), params],
		queryFn: ({ signal }) => getPresensiReportBulanan(params, signal),
		enabled: options?.enabled ?? true
	});
};
