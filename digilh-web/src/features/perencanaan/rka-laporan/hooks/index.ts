import { type UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { getCityName } from '@/shared/utils/text';
import { QUERY_KEYS } from '../constants';
import { useReportSettingsContext } from '../providers/report-settings-provider';
import {
	getLaporanBlSkpd,
	getLaporanBlSubGiat,
	getLaporanPendapatanSkpd,
	getLaporanRingkasanSkpd
} from '../services';
import type {
	GetLaporanBlSkpdParams,
	GetLaporanPendapatanSkpdParams,
	GetLaporanRingkasanSkpdParams,
	GetLaporanSubGiatParams,
	LapRkaBlSkpd,
	LapRkaPendapatan,
	LapRkaRingkasanSkpd,
	LapRkaSubGiat,
	ReportSettings
} from '../types';

export { useTapdPrompt } from './use-tapd-prompt';

export const useGetLaporanBlSubGiat = (
	params: GetLaporanSubGiatParams,
	options?: Pick<UseQueryOptions<LapRkaSubGiat>, 'enabled'>
) => {
	const hasValidParams =
		!!params.rkaSubGiatId || !!params.rkaSkpdId || (!!params.skpdId && !!params.jadwalId);

	return useQuery({
		queryKey: QUERY_KEYS.subKegiatan(params),
		queryFn: ({ signal }) => getLaporanBlSubGiat(params, signal),
		enabled: hasValidParams && (options?.enabled ?? true)
	});
};

export const useGetLaporanPendapatanSkpd = (
	params: GetLaporanPendapatanSkpdParams,
	options?: Pick<UseQueryOptions<LapRkaPendapatan>, 'enabled'>
) => {
	const hasValidParams = !!params.rkaSkpdId || (!!params.skpdId && !!params.jadwalId);

	return useQuery({
		queryKey: QUERY_KEYS.pendapatan(params),
		queryFn: ({ signal }) => getLaporanPendapatanSkpd(params, signal),
		enabled: hasValidParams && (options?.enabled ?? true)
	});
};

export const useGetLaporanBlSkpd = (
	params: GetLaporanBlSkpdParams,
	options?: Pick<UseQueryOptions<LapRkaBlSkpd>, 'enabled'>
) => {
	const hasValidParams = !!params.rkaSkpdId || (!!params.skpdId && !!params.jadwalId);

	return useQuery({
		queryKey: QUERY_KEYS.blSkpd(params),
		queryFn: ({ signal }) => getLaporanBlSkpd(params, signal),
		enabled: hasValidParams && (options?.enabled ?? true)
	});
};

export const useGetLaporanRingkasanSkpd = (
	params: GetLaporanRingkasanSkpdParams,
	options?: Pick<UseQueryOptions<LapRkaRingkasanSkpd>, 'enabled'>
) => {
	const hasValidParams = !!params.rkaSkpdId || (!!params.skpdId && !!params.jadwalId);

	return useQuery({
		queryKey: QUERY_KEYS.ringkasan(params),
		queryFn: ({ signal }) => getLaporanRingkasanSkpd(params, signal),
		enabled: hasValidParams && (options?.enabled ?? true)
	});
};

export const useReportSettings = () => {
	const { settings, saveSettings, openSetting, setOpenSetting } = useReportSettingsContext();
	return { settings, saveSettings, openSetting, setOpenSetting };
};

export const useSyncReportSettings = (data?: {
	rkaSkpd?: { id: string };
	rkaJadwal?: { isPerubahan?: number };
	namaDaerah?: string;
	kepalaSkpd?: { nama?: string; jabatan?: string; nip?: string; pangkat?: string };
}) => {
	const { saveSettings } = useReportSettingsContext();

	// biome-ignore lint/correctness/useExhaustiveDependencies: <>
	useEffect(() => {
		if (!data?.rkaSkpd?.id) return;
		const newVal: Partial<ReportSettings> = { showAs: 'murni' };
		if (typeof data.rkaJadwal?.isPerubahan === 'number') {
			newVal.showAs = data.rkaJadwal.isPerubahan === 1 ? 'perubahan' : 'murni';
		}
		if (typeof data.rkaSkpd?.id === 'string') {
			newVal.lokasiTtd = getCityName(data.namaDaerah) || '';
			newVal.namaKepalaSkpd = data.kepalaSkpd?.nama || '';
			newVal.nipKepalaSkpd = data.kepalaSkpd?.nip || '';
			newVal.pangkatKepalaSkpd = data.kepalaSkpd?.pangkat || '';
			newVal.jabatanKepalaSkpd = data.kepalaSkpd?.jabatan || '';
			newVal.kepalaSkpdPegawaiId = '';
			newVal.namaDaerah = data.namaDaerah || '';
		}
		saveSettings((prev) => ({ ...prev, ...newVal }));
	}, [data?.rkaSkpd?.id]);
};
