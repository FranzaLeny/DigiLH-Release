import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { OutputCreateSchema, OutputJenisNaskahCreateSchema } from './schema';

export const ACTIONS = [
	'edit',
	'delete',
	'view',
	'activate',
	'lock',
	'create',
	'list',
	'deactivate',
	'draft',
	'archive'
] as const;

export type PenomoranAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'penomoran'>;

export const ACTIONS_PERMISSION: Record<PenomoranAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	list: 'list',
	activate: 'update',
	deactivate: 'update',
	lock: 'update',
	draft: 'update',
	archive: 'update'
};

export const DISABLED_ACTIONS: Partial<Record<number, PenomoranAction[]>> = {
	[STATUS.DRAFT]: ['deactivate', 'draft'],
	[STATUS.INACTIVE]: ['deactivate'],
	[STATUS.ACTIVE]: ['activate', 'edit', 'delete'],
	[STATUS.ARCHIVED]: ['archive', 'edit', 'delete'],
	[STATUS.LOCKED]: ['delete', 'edit', 'deactivate', 'lock', 'draft', 'archive', 'activate']
};

export const ACCESS = 'penomoran';

export const KATEGORI_PENOMORAN_VALUES = [
	'SURAT-KELUAR',
	'SURAT-MASUK',
	'SPD',
	'SPT',
	'SURAT-KEPUTUSAN',
	'LHU'
] as const;

export const KATEGORI_PENOMORAN_OPTIONS: {
	label: string;
	value: (typeof KATEGORI_PENOMORAN_VALUES)[number];
}[] = [
	{ label: 'Surat Keluar', value: 'SURAT-KELUAR' },
	{ label: 'Surat Masuk', value: 'SURAT-MASUK' },
	{ label: 'Surat Perintah Tugas', value: 'SPT' },
	{ label: 'Surat Perjalanan Dinas', value: 'SPD' },
	{ label: 'Surat Keputusan', value: 'SURAT-KEPUTUSAN' },
	{ label: 'Laporan Hasil Uji (LHU)', value: 'LHU' }
];

export const STATUS_PENOMORAN = [
	STATUS.DRAFT,
	STATUS.INACTIVE,
	STATUS.ACTIVE,
	STATUS.ARCHIVED,
	STATUS.LOCKED
];

export const TITLES: Record<PenomoranAction | 'confirm', string> = {
	delete: 'Hapus Penomoran Surat',
	edit: 'Ubah Penomoran Surat',
	deactivate: 'Nonaktifkan Penomoran Surat',
	view: 'Detail Penomoran Surat',
	create: 'Tambah Penomoran Surat',
	list: 'Penomoran Surat',
	activate: 'Aktifkan Penomoran Surat',
	lock: 'Kunci Penomoran Surat',
	draft: 'Draftkan Penomoran Surat',
	archive: 'Arsipkan Penomoran Surat',
	confirm: 'Konfirmasi Penomoran Surat'
};

export const PATHNAME: Route = '/umum/penomoran';

export const API_PATH = '/umum/penomoran';

export const QUERY_KEYS = {
	all: ['penomoran'] as const,
	list: () => [...QUERY_KEYS.all, 'listPenomoran'] as const,
	jenisNaskahList: () => [...QUERY_KEYS.all, 'jenisNaskahPenomoran'] as const,
	jenisNaskahDetail: (id: string) => [...QUERY_KEYS.all, 'detailJenisNaskah', id] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detailPenomoran', id] as const
} as const;

export const INITIAL_DEFAULT_VALUES: OutputCreateSchema = {
	jenisNaskahId: '',
	skpdId: '',
	nama: '',
	kategori: 'SURAT-KELUAR',
	tahun: new Date().getFullYear(),
	deskripsi: null,
	keterangan: null,
	nomorUrut: 0,
	template: null,
	kode: null,
	kodeSkpd: null
};

export const INITIAL_JENIS_NASKAH_DEFAULT_VALUES: OutputJenisNaskahCreateSchema = {
	nama: '',
	kode: null,
	isTerpusat: false,
	deskripsi: null
};
