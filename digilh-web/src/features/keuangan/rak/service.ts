import { apiGet } from '@/shared/lib/api-client';
import type { LaporanRakResponse } from './schema';

export type GetLaporanRakParams = { skpdId?: string; jadwalId?: string; rkaSubGiatId?: string };

export const getLaporanRak = async (params: GetLaporanRakParams) => {
	return apiGet<LaporanRakResponse>('/keuangan/rak/laporan', { params });
};
