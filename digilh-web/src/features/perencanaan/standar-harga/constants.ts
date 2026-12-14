import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { GetStandarHargaParams } from './types';

export const API_PATH = '/perencanaan/standar-harga';
export const PATHNAME: Route = '/perencanaan/standar-harga';

export const STATUS_STANDAR_HARGA = [STATUS.DRAFT, STATUS.ACTIVE, STATUS.LOCKED];

export const TITLES = {
	list: 'Master Standar Harga',
	create: 'Tambah Standar Harga',
	edit: 'Ubah Standar Harga',
	view: 'Detail Standar Harga',
	delete: 'Hapus Standar Harga',
	lock: 'Kunci Standar Harga',
	activate: 'Aktifkan Standar Harga',
	draft: 'Kembalikan ke Draf',
	confirm: 'Konfirmasi Standar Harga'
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

export type StandarHargaAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'prnc_standar_harga'>;

export const ACTIONS_PERMISSION: Record<StandarHargaAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	list: 'list',
	lock: 'update',
	activate: 'update',
	draft: 'update'
};

export const DISABLED_ACTIONS: Partial<Record<number, StandarHargaAction[]>> = {
	[STATUS.DRAFT]: ['lock', 'draft'],
	[STATUS.ACTIVE]: ['edit', 'delete', 'activate'],
	[STATUS.LOCKED]: ['edit', 'delete', 'lock', 'draft']
};

export const ACCESS = 'prnc_standar_harga';

export const QUERY_KEYS = {
	all: ['prnc-standar-harga'] as const,
	list: (params?: GetStandarHargaParams) => [...QUERY_KEYS.all, 'list', params] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const
};

export const TIPE_STANDAR_HARGA = ['ASB', 'HSPK', 'SBU', 'SSH'] as const;

export const INITIAL_DEFAULT_VALUES = {
	harga: 0,
	kelompok: 1,
	kodeKelStandarHarga: '',
	kodeStandarHarga: '',
	namaKelStandarHarga: '',
	namaStandarHarga: '',
	nilaiTkdn: 0,
	satuan: '',
	tahun: new Date().getFullYear(),
	tipeStandarHarga: 'SSH',
	isPdn: 0,
	isSipd: 0,
	spek: null,
	status: STATUS.DRAFT
};
