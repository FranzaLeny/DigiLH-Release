import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { OutputCreateSchema } from './schema';
import type { JenisPegawai } from './types';

export const JENIS_PEGAWAI: JenisPegawai[] = ['PNS', 'PPPK', 'NON_ASN'];
export const JENIS_PEGAWAI_LABEL: Record<JenisPegawai, string> = {
	PNS: 'PNS',
	PPPK: 'PPPK',
	NON_ASN: 'NON_ASN'
};

export const ITEMS_JENIS_PEGAWAI: { label: string; value: JenisPegawai }[] = [
	{ label: 'PNS', value: 'PNS' },
	{ label: 'PPPK', value: 'PPPK' },
	{ label: 'NON ASN', value: 'NON_ASN' }
];

export const ITEMS_JENIS_ESELON: { label: string; value: number }[] = [
	{ label: 'Eselon I', value: 1 },
	{ label: 'Eselon II', value: 2 },
	{ label: 'Eselon III', value: 3 },
	{ label: 'Eselon IV', value: 4 },
	{ label: 'Non Eselon', value: 6 }
];

export const JENIS_KELAMIN = ['L', 'P'] as const;

export const ITEMS_JENIS_KELAMIN: { label: string; value: (typeof JENIS_KELAMIN)[number] }[] = [
	{ label: 'Laki-laki', value: 'L' },
	{ label: 'Perempuan', value: 'P' }
];

export const API_PATH = '/umum/pegawai';

export const QUERY_KEYS = {
	all: ['pegawai'] as const,
	list: () => [...QUERY_KEYS.all, 'list'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const
};

export const STATUS_PEGAWAI = [STATUS.DRAFT, STATUS.ACTIVE, STATUS.ARCHIVED];

export const ACTIONS = [
	'create',
	'edit',
	'delete',
	'view',
	'list',
	'activate',
	'deactivate',
	'lock',
	'draft',
	'archive'
] as const;

export type PegawaiAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'pegawai'>;

export const ACTIONS_PERMISSION: Record<PegawaiAction, AccessPermission> = {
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

export const ACCESS = 'pegawai';

const TODO_ACTIONS: PegawaiAction[] = ['lock', 'deactivate'];
export const DISABLED_ACTIONS: Partial<Record<number, PegawaiAction[]>> = {
	[STATUS.DRAFT]: ['draft', ...TODO_ACTIONS],
	[STATUS.INACTIVE]: TODO_ACTIONS,
	[STATUS.ACTIVE]: ['activate', 'edit', 'delete', ...TODO_ACTIONS],
	[STATUS.ARCHIVED]: ['archive', 'edit', 'delete', ...TODO_ACTIONS],
	[STATUS.LOCKED]: TODO_ACTIONS
};

export const TITLES: Record<PegawaiAction | 'confirm', string> = {
	delete: 'Hapus Pegawai',
	edit: 'Ubah Pegawai',
	view: 'Detail Pegawai',
	create: 'Tambah Pegawai',
	list: 'Daftar Pegawai',
	activate: 'Aktifkan Pegawai',
	deactivate: 'Nonaktifkan Pegawai',
	lock: 'Kunci Pegawai',
	draft: 'Kembalikan Pegawai ke Draft',
	archive: 'Arsipkan Pegawai',
	confirm: 'Konfirmasi Pegawai'
};

export const PATHNAME: Route = '/umum/pegawai';

export const INITIAL_DEFAULT_VALUES: OutputCreateSchema = {
	nama: '',
	namaTanpaGelar: '',
	namaSkpd: '',
	skpdId: '',
	gelarDepan: null,
	gelarBelakang: null,
	instansi: 'Pemerintah Kabupaten Lembata',
	jenisPegawai: 'PNS' as const,
	jenisKelamin: 'L' as const,
	kodePangkatGolongan: null,
	eselon: 6,
	tanggalAsn: null,
	tempatLahir: null,
	alamat: null,
	isAsn: 1,
	isTtd: 0,
	nik: null,
	nip: null,
	jabatan: null,
	tanggalLahir: null
};
