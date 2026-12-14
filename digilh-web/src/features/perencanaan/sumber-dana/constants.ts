import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { GetSumberDanaParams } from './types';

export const API_PATH = '/perencanaan/sumber-dana';
export const PATHNAME: Route = '/perencanaan/sumber-dana';

export const STATUS_SUMBER_DANA = [STATUS.DRAFT, STATUS.ACTIVE, STATUS.LOCKED];

export const TITLES = {
	list: 'Master Sumber Dana',
	create: 'Tambah Sumber Dana',
	edit: 'Ubah Sumber Dana',
	view: 'Detail Sumber Dana',
	delete: 'Hapus Sumber Dana',
	lock: 'Kunci Sumber Dana',
	activate: 'Aktifkan Sumber Dana',
	draft: 'Kembalikan ke Draf',
	confirm: 'Konfirmasi Sumber Dana'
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

export type SumberDanaAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'prnc_sumber_dana'>;

export const ACTIONS_PERMISSION: Record<SumberDanaAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	list: 'list',
	lock: 'update',
	activate: 'update',
	draft: 'update'
};

export const DISABLED_ACTIONS: Partial<Record<number, SumberDanaAction[]>> = {
	[STATUS.DRAFT]: ['lock', 'draft'],
	[STATUS.ACTIVE]: ['edit', 'delete', 'activate'],
	[STATUS.LOCKED]: ['edit', 'delete', 'lock', 'draft']
};

export const ACCESS = 'prnc_sumber_dana';

export const QUERY_KEYS = {
	all: ['prnc-sumber-dana'] as const,
	list: (params?: GetSumberDanaParams) => [...QUERY_KEYS.all, 'list', params] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const
};

export const INITIAL_DEFAULT_VALUES = {
	kodeDana: '',
	namaDana: '',
	level: 1,
	setInput: 1,
	setKabKota: 1,
	setProv: 0,
	tahun: [new Date().getFullYear()]
};
