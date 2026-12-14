import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';

export const ACCESS = 'surat_masuk';

export const ACTIONS = [
	'list',
	'view',
	'create',
	'edit',
	'delete',
	'lock',
	'unlock',
	'disposisi',
	'tandaTerima'
] as const;

export type SuratMasukAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<typeof ACCESS>;

export const ACTIONS_PERMISSION: Record<SuratMasukAction, AccessPermission> = {
	list: 'list',
	view: 'get',
	create: 'create',
	edit: 'update',
	delete: 'delete',
	lock: 'lock',
	unlock: 'lock',
	disposisi: 'get',
	tandaTerima: 'get'
};

export const STATUS_SURAT_MASUK = [STATUS.DRAFT, STATUS.LOCKED];

export const SIFAT_SURAT_OBJ = {
	B: 'Biasa',
	P: 'Penting',
	R: 'Rahasia',
	S: 'Segera',
	SS: 'Sangat Segera'
} as const;

export const SIFAT_SURAT: Array<{
	label: (typeof SIFAT_SURAT_OBJ)[keyof typeof SIFAT_SURAT_OBJ];
	value: keyof typeof SIFAT_SURAT_OBJ;
	code: keyof typeof SIFAT_SURAT_OBJ;
}> = [
	{ label: 'Biasa', value: 'B', code: 'B' },
	{ label: 'Penting', value: 'P', code: 'P' },
	{ label: 'Rahasia', value: 'R', code: 'R' },
	{ label: 'Segera', value: 'S', code: 'S' },
	{ label: 'Sangat Segera', value: 'SS', code: 'SS' }
];

export const DISABLED_ACTIONS: Partial<Record<number, SuratMasukAction[]>> = {
	[STATUS.DRAFT]: ['unlock', 'disposisi', 'tandaTerima'],
	[STATUS.LOCKED]: ['lock', 'edit', 'delete']
};

export const TITLES: Record<SuratMasukAction | 'confirm', string> = {
	list: 'Surat Masuk',
	view: 'Detail Surat Masuk',
	create: 'Tambah Surat Masuk',
	edit: 'Ubah Surat Masuk',
	delete: 'Hapus Surat Masuk',
	lock: 'Kunci Surat Masuk',
	unlock: 'Batal Kunci Surat Masuk',
	disposisi: 'Cetak Lembar Disposisi',
	tandaTerima: 'Cetak Tanda Terima',
	confirm: 'Konfirmasi Surat Masuk'
};

export const PATHNAME: Route = '/umum/surat/masuk';

export const API_PATH = '/umum/surat/masuk';

export const QUERY_KEYS = {
	all: ['surat-masuk'] as const,
	list: () => [...QUERY_KEYS.all, 'listSuratMasuk'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detailSuratMasuk', id] as const
} as const;

export const INITIAL_DEFAULT_VALUES = {
	tanggalSurat: new Date().toISOString().slice(0, 10),
	tanggalTerima: new Date().toISOString().slice(0, 10),
	sifat: SIFAT_SURAT[0].value,
	penomoranId: '',
	noBerkas: null,
	noPetunjuk: null,
	noPaket: null,
	pegawaiId: null,
	namaPenerima: null
};
