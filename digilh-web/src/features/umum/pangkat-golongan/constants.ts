import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { OutputCreateSchema } from './schema';

export const API_PATH = '/umum/pangkat-golongan';

export const QUERY_KEYS = {
	all: ['pangkat-golongan'] as const,
	list: () => [...QUERY_KEYS.all, 'list'] as const,
	detail: (kode: string) => [...QUERY_KEYS.all, 'detail', kode] as const
};

export type AccessPermission = Statement<'pangkat_golongan'>;

export const STATUS_PANGKAT_GOLONGAN = [
	STATUS.DRAFT,
	STATUS.INACTIVE,
	STATUS.ACTIVE,
	STATUS.ARCHIVED,
	STATUS.LOCKED
];

export const ACTIONS = [
	'edit',
	'delete',
	'activate',
	'deactivate',
	'lock',
	'create',
	'view',
	'list',
	'draft',
	'archive'
] as const;
export type PangkatGolonganAction = (typeof ACTIONS)[number];

export const ACCESS = 'pangkat_golongan';

export const DISABLED_ACTIONS: Partial<Record<number, PangkatGolonganAction[]>> = {
	[STATUS.DRAFT]: ['deactivate', 'draft'],
	[STATUS.INACTIVE]: ['deactivate'],
	[STATUS.ACTIVE]: ['activate', 'edit', 'delete'],
	[STATUS.ARCHIVED]: ['archive', 'edit', 'delete'],
	[STATUS.LOCKED]: ['delete', 'edit', 'deactivate', 'lock', 'draft', 'archive', 'activate']
};

export const ACTIONS_PERMISSION: Record<PangkatGolonganAction, AccessPermission> = {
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

export const TITLES: Record<PangkatGolonganAction | 'confirm', string> = {
	delete: 'Hapus Pangkat Golongan',
	edit: 'Ubah Pangkat Golongan',
	view: 'Detail Pangkat Golongan',
	create: 'Tambah Pangkat Golongan',
	list: 'Pangkat Golongan',
	activate: 'Aktifkan Pangkat Golongan',
	deactivate: 'Nonaktifkan Pangkat Golongan',
	lock: 'Kunci Pangkat Golongan',
	draft: 'Draftkan Pangkat Golongan',
	archive: 'Arsipkan Pangkat Golongan',
	confirm: 'Konfirmasi Pangkat Golongan'
};

export const PATHNAME: Route = '/umum/pangkat-golongan';

export const INITIAL_DEFAULT_VALUES: OutputCreateSchema = {
	pangkat: null,
	ruang: null,
	keterangan: null,
	golongan: '',
	kode: ''
};
