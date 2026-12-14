import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { GetTahapanParams } from './types';

export const API_PATH = '/perencanaan/tahapan';
export const PATHNAME: Route = '/perencanaan/tahapan';

export const STATUS_TAHAPAN = [
	STATUS.DRAFT,
	STATUS.INACTIVE,
	STATUS.ACTIVE,
	STATUS.ARCHIVED,
	STATUS.LOCKED
];

export const TITLES = {
	list: 'Master Tahapan Perencanaan',
	create: 'Tambah Tahapan',
	edit: 'Ubah Tahapan',
	copy: 'Salin Tahapan',
	view: 'Detail Tahapan',
	delete: 'Hapus Tahapan',
	lock: 'Kunci Tahapan',
	activate: 'Aktifkan Tahapan',
	deactivate: 'Nonaktifkan Tahapan',
	draft: 'Draftkan Tahapan',
	archive: 'Arsipkan Tahapan',
	confirm: 'Konfirmasi Tahapan'
};

export const ACTIONS = [
	'edit',
	'delete',
	'view',
	'create',
	'copy',
	'list',
	'lock',
	'activate',
	'deactivate',
	'draft',
	'archive'
] as const;

export type TahapanAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'prnc_tahapan'>;

export const ACTIONS_PERMISSION: Record<TahapanAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	copy: 'create',
	list: 'list',
	lock: 'update',
	activate: 'update',
	deactivate: 'update',
	draft: 'update',
	archive: 'update'
};

export const ACCESS = 'prnc_tahapan';

export const DISABLED_ACTIONS: Partial<Record<number, TahapanAction[]>> = {
	[STATUS.DRAFT]: ['deactivate', 'draft', 'lock'],
	[STATUS.INACTIVE]: ['deactivate', 'lock'],
	[STATUS.ACTIVE]: ['activate', 'edit', 'delete'],
	[STATUS.ARCHIVED]: ['archive', 'edit', 'delete', 'lock'],
	[STATUS.LOCKED]: ['delete', 'edit', 'deactivate', 'lock', 'draft', 'archive', 'activate']
};

export const QUERY_KEYS = {
	all: ['prnc-tahapan'] as const,
	list: (params?: GetTahapanParams) => [...QUERY_KEYS.all, 'list', params] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const
};

export const INITIAL_DEFAULT_VALUES = {
	namaTahap: '',
	statusTahap: null,
	tipeTahap: null,
	status: STATUS.ACTIVE
};
