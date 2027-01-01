import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';

export const ACTIONS = [
	'edit',
	'delete',
	'view',
	'activate',
	'deactivate',
	'create',
	'list',
	'draft',
	'archive',
	'setDefault'
] as const;

export type SkpdAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'skpd'>;

export const ACTIONS_PERMISSION: Record<SkpdAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	list: 'list',
	activate: 'update',
	deactivate: 'update',
	draft: 'update',
	archive: 'update',
	setDefault: 'update'
};

export const STATUS_SKPD = [STATUS.DRAFT, STATUS.ACTIVE, STATUS.ARCHIVED];

export const DISABLED_ACTIONS: Partial<Record<number, SkpdAction[]>> = {
	[STATUS.DRAFT]: ['deactivate', 'draft', 'archive'],
	[STATUS.INACTIVE]: ['deactivate', 'draft', 'setDefault', 'archive', 'edit'],
	[STATUS.ACTIVE]: ['activate', 'edit', 'delete', 'deactivate'],
	[STATUS.ARCHIVED]: ['archive', 'edit', 'delete', 'deactivate']
};

export const ACCESS = 'skpd';

export const TITLES: Record<SkpdAction | 'confirm', string> = {
	delete: 'Hapus SKPD',
	edit: 'Ubah SKPD',
	view: 'Detail SKPD',
	create: 'Tambah SKPD',
	list: 'SKPD',
	activate: 'Aktifkan SKPD',
	deactivate: 'Nonaktifkan SKPD',
	draft: 'Kembalikan SKPD ke Draft',
	archive: 'Arsipkan SKPD',
	setDefault: 'Jadikan SKPD Default',
	confirm: 'Konfirmasi SKPD'
};

export const PATHNAME: Route = '/umum/skpd';

export const API_PATH = '/umum/skpd';

export const QUERY_KEYS = {
	all: ['skpd'] as const,
	list: () => [...QUERY_KEYS.all, 'listSkpd'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detailSkpd', id] as const,
	prerequisitesAll: ['prerequisites'] as const,
	prerequisites: (id?: string | null, params?: { tahun?: number }) =>
		[...(id ? QUERY_KEYS.detail(id) : QUERY_KEYS.all), 'prerequisites', params] as const
} as const;

export const INITIAL_DEFAULT_VALUES = { jenisSkpd: 'SKPD' as const, skpdId: null, singkatan: null };

export const SKPD_JENIS_ITEMS = [
	{ label: 'SKPD / OPD (PA)', value: 'SKPD' },
	{ label: 'Sub SKPD (KPA)', value: 'SUB-SKPD' },
	{ label: 'Unit Organisasi / Unit Kerja', value: 'SUB-UNIT' }
] as const;
