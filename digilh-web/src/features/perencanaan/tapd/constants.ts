import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { GetTapdAnggotaParams, GetTapdParams } from './types';

export const API_PATH = '/perencanaan/tapd';
export const PATHNAME: Route = '/perencanaan/tapd';

export const STATUS_TAPD = [STATUS.DRAFT, STATUS.ACTIVE, STATUS.LOCKED];

export const TITLES = {
	list: 'Tim Anggaran Pemerintah Daerah (TAPD)',
	create: 'Tambah TAPD',
	copy: 'Salin TAPD',
	edit: 'Ubah TAPD',
	view: 'Detail TAPD',
	delete: 'Hapus TAPD',
	assign: 'Petakan TAPD ke SKPD',
	lock: 'Kunci TAPD',
	activate: 'Aktifkan TAPD',
	draft: 'Kembalikan ke Draf',
	confirm: 'Konfirmasi TAPD'
};

export const ACTIONS = [
	'edit',
	'delete',
	'view',
	'create',
	'copy',
	'list',
	'assign',
	'lock',
	'activate',
	'draft'
] as const;

export type TapdAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'prnc_tapd'>;

export const ACTIONS_PERMISSION: Record<TapdAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	copy: 'create',
	list: 'list',
	assign: 'update',
	lock: 'update',
	activate: 'update',
	draft: 'update'
};

export const ACCESS = 'prnc_tapd';

export const DISABLED_ACTIONS: Partial<Record<number, TapdAction[]>> = {
	[STATUS.DRAFT]: ['lock', 'draft', 'assign'],
	[STATUS.ACTIVE]: ['edit', 'delete', 'activate'],
	[STATUS.LOCKED]: ['edit', 'delete', 'lock', 'assign']
};

export const QUERY_KEYS = {
	all: ['prnc-tapd'] as const,
	list: (params?: GetTapdParams) => [...QUERY_KEYS.all, 'list', params] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const,
	anggota: (params?: GetTapdAnggotaParams) => [...QUERY_KEYS.all, 'anggota', params] as const
};

export const INITIAL_DEFAULT_VALUES = {
	nama: '',
	tahun: new Date().getFullYear(),
	anggota: [{ nip: '', nama: '', jabatan: '' }]
};
