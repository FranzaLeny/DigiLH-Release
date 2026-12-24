import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { KATEGORI_SURAT_KELUAR } from '@/shared/constants/surat';

export const ACCESS = 'surat_keluar';

export const ACTIONS = [
	'edit',
	'view',
	'register-number',
	'revoke-register-number',
	'delete',
	'create',
	'list'
] as const;

export type SuratKeluarAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<typeof ACCESS>;

export const ACTIONS_PERMISSION: Record<SuratKeluarAction, AccessPermission> = {
	edit: 'update',
	view: 'get',
	create: 'create',
	list: 'list',
	'register-number': 'register',
	'revoke-register-number': 'register',
	delete: 'delete'
};

export const STATUS_SURAT_KELUAR = [STATUS.DRAFT, STATUS.REGISTERED];

export type KategoriSuratKeluar = (typeof KATEGORI_SURAT_KELUAR)[number];

export const KATEGORI_SURAT_KELUAR_OPTIONS: { label: string; value: KategoriSuratKeluar }[] = [
	{ label: 'Surat Keluar', value: 'SURAT-KELUAR' },
	{ label: 'Surat Keputusan', value: 'SURAT-KEPUTUSAN' },
	{ label: 'Laporan Hasil Uji (LHU)', value: 'LHU' }
];

export const getKategoriSuratKeluarLabel = (kategori?: KategoriSuratKeluar | null) =>
	KATEGORI_SURAT_KELUAR_OPTIONS.find((item) => item.value === kategori)?.label ||
	kategori ||
	'Surat Keluar';

export const SIFAT_SURAT = [
	{ label: 'Biasa', value: 'B', code: 'B' },
	{ label: 'Penting', value: 'P', code: 'P' },
	{ label: 'Rahasia', value: 'R', code: 'R' },
	{ label: 'Segera', value: 'S', code: 'S' },
	{ label: 'Sangat Segera', value: 'SS', code: 'SS' }
];

export const DISABLED_ACTIONS: Partial<Record<number, SuratKeluarAction[]>> = {
	[STATUS.DRAFT]: ['revoke-register-number'],
	[STATUS.REGISTERED]: ['register-number', 'edit', 'delete']
};

export const TITLES: Record<SuratKeluarAction | 'confirm', string> = {
	delete: 'Hapus Surat Keluar',
	edit: 'Ubah Surat Keluar',
	view: 'Detail Surat Keluar',
	create: 'Tambah Surat Keluar',
	list: 'Surat Keluar',
	'register-number': 'Ambil Nomor Surat Keluar',
	'revoke-register-number': 'Batalkan Nomor Surat Keluar',
	confirm: 'Konfirmasi Surat Keluar'
};

export const PATHNAME: Route = '/umum/surat/keluar';

export const API_PATH = '/umum/surat/keluar';

export const QUERY_KEYS = {
	all: ['surat-keluar'] as const,
	list: () => [...QUERY_KEYS.all, 'listSuratKeluar'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detailSuratKeluar', id] as const
} as const;

export const INITIAL_DEFAULT_VALUES = {
	kategori: 'SURAT-KELUAR' as KategoriSuratKeluar,
	namaSkpd: '',
	tanggal: new Date().toISOString().slice(0, 10),
	tujuan: [],
	tembusan: [],
	perihal: '',
	isiRingkas: '',
	sifat: SIFAT_SURAT[0].value,
	keterangan: null,
	penomoranId: '',
	noTemplate: null
};
