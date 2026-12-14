import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { GetRkaJadwalParams, RkaJadwalActiveParams } from './types';

export const API_PATH = '/perencanaan/rka/jadwal';
export const PATHNAME: Route = '/perencanaan/rka/jadwal';

export const STATUS_RKA_JADWAL = [
	STATUS.DRAFT,
	STATUS.INACTIVE,
	STATUS.ACTIVE,
	STATUS.ARCHIVED,
	STATUS.LOCKED,
	STATUS.FINALIZED
];

export const TITLES = {
	list: 'Jadwal RKA',
	create: 'Tambah Jadwal RKA',
	edit: 'Ubah Jadwal RKA',
	copy: 'Salin Jadwal RKA',
	view: 'Detail Jadwal RKA',
	delete: 'Hapus Jadwal RKA',
	lock: 'Kunci Jadwal RKA',
	activate: 'Aktifkan Jadwal RKA',
	deactivate: 'Nonaktifkan Jadwal RKA',
	draft: 'Draftkan Jadwal RKA',
	archive: 'Arsipkan Jadwal RKA',
	extend: 'Ubah Jadwal Selesai',
	confirm: 'Konfirmasi Jadwal RKA'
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
	'archive',
	'extend'
] as const;

export type RkaJadwalAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'prnc_rka_jadwal'>;

export const ACTIONS_PERMISSION: Record<RkaJadwalAction, AccessPermission> = {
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
	archive: 'update',
	extend: 'update'
};

export const ACCESS = 'prnc_rka_jadwal';

export const DISABLED_ACTIONS: Partial<Record<number, RkaJadwalAction[]>> = {
	[STATUS.DRAFT]: ['deactivate', 'draft', 'lock', 'extend'],
	[STATUS.INACTIVE]: ['deactivate', 'lock', 'extend'],
	[STATUS.ACTIVE]: ['activate', 'edit', 'delete'],
	[STATUS.ARCHIVED]: ['archive', 'edit', 'delete', 'lock', 'extend'],
	[STATUS.LOCKED]: [
		'delete',
		'edit',
		'deactivate',
		'lock',
		'draft',
		'archive',
		// 'activate',
		'extend'
	],
	[STATUS.FINALIZED]: [
		'activate',
		'delete',
		'edit',
		'lock',
		'deactivate',
		'draft',
		'archive',
		'extend'
	]
};

export const QUERY_KEYS = {
	all: ['prnc-rka-jadwal'] as const,
	list: (params?: GetRkaJadwalParams) => [...QUERY_KEYS.all, 'list', params] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const,
	active: (params?: RkaJadwalActiveParams) => [...QUERY_KEYS.all, 'active', params] as const
};

export const INITIAL_DEFAULT_VALUES = {
	tahun: new Date().getFullYear(),

	isPerubahan: 0,
	isSipd: 0,
	geserKhusus: 0,
	namaSubTahap: '',
	namaTahap: null,
	tahapId: '',
	status: STATUS.DRAFT
};
