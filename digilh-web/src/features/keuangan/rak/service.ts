import { apiGet } from '@/shared/lib/api-client';
import type { LaporanRakResponse } from './schema';

export type GetLaporanRakParams = { skpdId?: string; jadwalId?: string; rkaSubGiatId?: string };

export type GetFormRakPerencanaanParams = {
	skpdId?: string;
	jadwalId?: string;
	rkaSkpdId?: string;
	rkaSubGiatId?: string;
	withZeroData?: boolean;
};

export const getLaporanRak = async (params: GetLaporanRakParams) => {
	return apiGet<LaporanRakResponse>('/keuangan/rak/laporan', { params });
};

export const getFormRakPerencanaan = async (params: GetFormRakPerencanaanParams) => {
	return apiGet<LaporanRakResponse>('/keuangan/rak/form-perencanaan', { params });
};
