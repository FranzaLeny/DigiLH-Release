import { apiGet } from '@/shared/lib/api-client';
import { API_PATH } from '../constants';
import type {
	GetLaporanBlSkpdParams,
	GetLaporanPendapatanSkpdParams,
	GetLaporanRingkasanSkpdParams,
	GetLaporanSubGiatParams,
	LapRkaBlSkpd,
	LapRkaPendapatan,
	LapRkaRingkasanSkpd,
	LapRkaSubGiat
} from '../types';

export const getLaporanBlSubGiat = async (
	params: GetLaporanSubGiatParams,
	signal?: AbortSignal
) => {
	return await apiGet<LapRkaSubGiat>(`${API_PATH}/belanja-sub-kegiatan`, { signal, params });
};

export const getLaporanPendapatanSkpd = async (
	params: GetLaporanPendapatanSkpdParams,
	signal?: AbortSignal
) => {
	return await apiGet<LapRkaPendapatan>(`${API_PATH}/pendapatan-skpd`, { signal, params });
};

export const getLaporanBlSkpd = async (params: GetLaporanBlSkpdParams, signal?: AbortSignal) => {
	return await apiGet<LapRkaBlSkpd>(`${API_PATH}/belanja-skpd`, { signal, params });
};

export const getLaporanRingkasanSkpd = async (
	params: GetLaporanRingkasanSkpdParams,
	signal?: AbortSignal
) => {
	return await apiGet<LapRkaRingkasanSkpd>(`${API_PATH}/ringkasan-skpd`, { signal, params });
};
