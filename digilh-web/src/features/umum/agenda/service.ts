import { apiGet } from '@/shared/lib/api-client';
import { SURAT_KELUAR_API_PATH, SURAT_MASUK_API_PATH } from './constants';
import type {
	GetSuratKeluarAgendaParams,
	GetSuratMasukAgendaParams,
	SuratKeluarAgendaItem,
	SuratMasukAgendaItem
} from './types';

export const getSuratKeluarAgenda = async (
	params: GetSuratKeluarAgendaParams,
	signal?: AbortSignal
) => {
	return await apiGet<{ items: SuratKeluarAgendaItem[] }>(`${SURAT_KELUAR_API_PATH}/agenda`, {
		signal,
		params
	});
};

export const getSuratMasukAgenda = async (
	params: GetSuratMasukAgendaParams,
	signal?: AbortSignal
) => {
	return await apiGet<{ items: SuratMasukAgendaItem[] }>(`${SURAT_MASUK_API_PATH}/agenda`, {
		signal,
		params
	});
};
