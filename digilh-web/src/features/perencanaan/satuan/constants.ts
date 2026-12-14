import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { GetSatuanParams } from './types';

export const API_PATH = '/perencanaan/satuan';
export const PATHNAME: Route = '/perencanaan/satuan';

export const STATUS_SATUAN = [STATUS.DRAFT, STATUS.ACTIVE, STATUS.LOCKED];

export const TITLES = {
	list: 'Master Satuan Perencanaan',
	create: 'Tambah Satuan',
	edit: 'Ubah Satuan',
	view: 'Detail Satuan',
	delete: 'Hapus Satuan',
	lock: 'Kunci Satuan',
	activate: 'Aktifkan Satuan',
	draft: 'Kembalikan ke Draf',
	confirm: 'Konfirmasi Satuan'
};

export const ACTIONS = [
	'edit',
	'delete',
	'view',
	'create',
	'list',
	'lock',
	'activate',
	'draft'
] as const;

export type SatuanAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'prnc_satuan'>;

export const ACTIONS_PERMISSION: Record<SatuanAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	list: 'list',
	lock: 'update',
	activate: 'update',
	draft: 'update'
};

export const DISABLED_ACTIONS: Partial<Record<number, SatuanAction[]>> = {
	[STATUS.DRAFT]: ['lock', 'draft'],
	[STATUS.ACTIVE]: ['edit', 'delete', 'activate'],
	[STATUS.LOCKED]: ['edit', 'delete', 'lock', 'draft']
};

export const ACCESS = 'prnc_satuan';

export const QUERY_KEYS = {
	all: ['prnc-satuan'] as const,
	list: (params?: GetSatuanParams) => [...QUERY_KEYS.all, 'list', params] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const
};

export const INITIAL_DEFAULT_VALUES: { namaSatuan?: string } = { namaSatuan: '' };
