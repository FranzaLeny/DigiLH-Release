export const API_PATH = '/perencanaan/rka/sub-kegiatan';

import type { GetRkaSubGiatListParams } from './types';

export const QUERY_KEYS = {
	all: ['prnc-rka-sub-kegiatan'] as const,
	list: (params?: GetRkaSubGiatListParams) => [...QUERY_KEYS.all, 'list', params] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const
};

export const INITIAL_DEFAULT_VALUES = {
	waktuAwal: 1,
	waktuAkhir: 12,
	pagu: 0,
	paguMurni: 0,
	paguIndikatif: 0,
	paguNDepan: 0,
	paguNLalu: 0,
	paguN2Depan: 0,
	paguN2Lalu: 0,
	rkpdMurni: 0,
	rkpdPak: 0,
	kuaMurni: 0,
	kuaPak: 0
};

export const PATHNAME = '/perencanaan/rka/sub-kegiatan';

export const TITLES: Record<string, string> = {
	list: 'RKA Sub Kegiatan',
	create: 'Tambah RKA Sub Kegiatan',
	view: 'Detail RKA Sub Kegiatan',
	edit: 'Ubah RKA Sub Kegiatan',
	delete: 'Hapus RKA Sub Kegiatan',
	lockBl: 'Kunci Sub Kegiatan',
	unlockBl: 'Buka Sub Kegiatan',
	lockBlRinci: 'Kunci Rincian',
	unlockBlRinci: 'Buka Rincian',
	rincian: 'Rincian Belanja',
	confirm: 'Konfirmasi RKA Sub Kegiatan'
};

export const ACTIONS = [
	'rincian',
	'edit',
	'delete',
	'view',
	'create',
	'list',
	'lockBl',
	'unlockBl',
	'lockBlRinci',
	'unlockBlRinci'
] as const;

export type RkaSubGiatAction = (typeof ACTIONS)[number];

import type { Statement } from '@/features/sistem/auth/auth-access';
export type AccessPermission = Statement<'prnc_rka_sub_giat'>;

export const ACTIONS_PERMISSION: Record<RkaSubGiatAction, AccessPermission> = {
	rincian: 'list',
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	list: 'list',
	lockBl: 'update',
	unlockBl: 'update',
	lockBlRinci: 'update',
	unlockBlRinci: 'update'
};

export const ACCESS = 'prnc_rka_sub_giat';
