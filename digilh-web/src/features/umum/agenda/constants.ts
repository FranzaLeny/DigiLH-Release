import type { Route } from 'next';

import type { AgendaTabKategori } from './types';

export const TITLE = 'Agenda Surat';
export const PATHNAME: Route = '/umum/surat/agenda';
export const SURAT_KELUAR_PATHNAME: Route = '/umum/surat/keluar';
export const SURAT_KELUAR_API_PATH = '/umum/surat/keluar';
export const SURAT_MASUK_PATHNAME: Route = '/umum/surat/masuk';
export const SURAT_MASUK_API_PATH = '/umum/surat/masuk';
export const PERJALANAN_DINAS_PATHNAME: Route = '/umum/surat/perjalanan-dinas';

export const QUERY_KEYS = {
	all: ['agenda'] as const,
	suratKeluar: () => [...QUERY_KEYS.all, 'suratKeluar'] as const,
	suratMasuk: () => [...QUERY_KEYS.all, 'suratMasuk'] as const
} as const;

export const AGENDA_TAB_ITEMS: { value: AgendaTabKategori; label: string; title: string }[] = [
	{ value: 'SURAT-KELUAR', label: 'Surat Keluar', title: 'Agenda Surat Keluar' },
	{ value: 'SURAT-MASUK', label: 'Surat Masuk', title: 'Agenda Surat Masuk' },
	{ value: 'PERJALANAN-DINAS', label: 'Perjalanan Dinas', title: 'Agenda Perjalanan Dinas' },
	{ value: 'SURAT-KEPUTUSAN', label: 'Surat Keputusan', title: 'Agenda Surat Keputusan' },
	{ value: 'LHU', label: 'LHU', title: 'Agenda Laporan Hasil Uji (LHU)' }
];
