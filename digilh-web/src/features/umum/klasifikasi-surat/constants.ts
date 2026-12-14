import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { OutputCreateSchema } from './schema';

export const ACTIONS = [
	'edit',
	'delete',
	'view',
	'set-kategori',
	'activate',
	'deactivate',
	'lock',
	'create',
	'list',
	'draft',
	'archive'
] as const;

export type SuratKlasifikasiAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'surat_klasifikasi'>;

export const ACTIONS_PERMISSION: Record<SuratKlasifikasiAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	'set-kategori': 'update',
	create: 'create',
	list: 'list',
	activate: 'update',
	deactivate: 'update',
	lock: 'update',
	draft: 'update',
	archive: 'update'
};

export const STATUS_SURAT_KLASIFIKASI = [
	STATUS.DRAFT,
	STATUS.ACTIVE,
	STATUS.ARCHIVED,
	STATUS.LOCKED
];

const TODO_ACTIONS: SuratKlasifikasiAction[] = ['deactivate'];

export const DISABLED_ACTIONS: Partial<Record<number, SuratKlasifikasiAction[]>> = {
	[STATUS.DRAFT]: ['draft', 'archive', ...TODO_ACTIONS],
	[STATUS.INACTIVE]: TODO_ACTIONS,
	[STATUS.ACTIVE]: ['activate', 'delete', ...TODO_ACTIONS],
	[STATUS.ARCHIVED]: ['archive', 'edit', 'delete', 'set-kategori', ...TODO_ACTIONS],
	[STATUS.LOCKED]: [...TODO_ACTIONS, 'archive', 'edit', 'lock', 'delete', 'set-kategori']
};

export const ACCESS = 'surat_klasifikasi';

export const TITLES: Record<SuratKlasifikasiAction | 'confirm', string> = {
	delete: 'Hapus Klasifikasi Surat',
	edit: 'Ubah Klasifikasi Surat',
	view: 'Detail Klasifikasi Surat',
	'set-kategori': 'Atur Kategori Klasifikasi Surat',
	create: 'Tambah Klasifikasi Surat',
	list: 'Klasifikasi Surat',
	activate: 'Aktifkan Klasifikasi Surat',
	deactivate: 'Nonaktifkan Klasifikasi Surat',
	lock: 'Kunci Klasifikasi Surat',
	draft: 'Draftkan Klasifikasi Surat',
	archive: 'Arsipkan Klasifikasi Surat',
	confirm: 'Konfirmasi Klasifikasi Surat'
};

export const PATHNAME: Route = '/umum/surat/klasifikasi';

export const API_PATH = '/umum/surat/klasifikasi';

export const QUERY_KEYS = {
	all: ['surat-klasifikasi'] as const,
	list: () => [...QUERY_KEYS.all, 'listSuratKlasifikasi'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detailSuratKlasifikasi', id] as const
} as const;

export const INITIAL_DEFAULT_VALUES: OutputCreateSchema = {
	keterangan: null,
	pertimbangan: null,
	kodefikasi: null,
	kode: '',
	nama: '',
	parentId: null,
	kategori: ['SURAT-KELUAR']
};
