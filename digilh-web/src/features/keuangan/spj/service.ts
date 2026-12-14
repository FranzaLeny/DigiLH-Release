import { apiGet } from '@/shared/lib/api-client';
import type { LaporanSpjResponse } from './types';

export type GetLaporanSpjParams = { tahun?: number; skpdId?: string };

export const getLaporanSpj = async (params: GetLaporanSpjParams) => {
	return apiGet<LaporanSpjResponse>('/keuangan/spj/laporan', { params });
};
