import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { LabTitikPantauCreateInput } from './types';

export const API_PATH = '/layanan/lab/titik-pantau';
export const PATHNAME: Route = '/layanan/lab/titik-pantau';

export const STATUS_LAB_TITIK_PANTAU = [STATUS.ACTIVE, STATUS.INACTIVE];
export const STATUS_VALUES = STATUS_LAB_TITIK_PANTAU;

export const TITLES = {
	list: 'Master Titik Pantau & Lokasi Pengamatan',
	create: 'Tambah Titik Pantau Lingkungan',
	edit: 'Ubah Titik Pantau Lingkungan',
	view: 'Detail Titik Pantau Lingkungan',
	delete: 'Hapus Titik Pantau Lingkungan',
	activate: 'Aktifkan Titik Pantau Lingkungan',
	deactivate: 'Nonaktifkan Titik Pantau Lingkungan',
	confirm: 'Konfirmasi Titik Pantau Lingkungan'
} as const;

export const ACTIONS = [
	'edit',
	'delete',
	'view',
	'create',
	'list',
	'activate',
	'deactivate'
] as const;

export type LabTitikPantauAction = (typeof ACTIONS)[number];

export const ACCESS = 'lab_titik_pantau';
export type AccessPermission = Statement<'lab_titik_pantau'>;

export const ACTIONS_PERMISSION: Record<LabTitikPantauAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	list: 'list',
	activate: 'update',
	deactivate: 'update'
};

export const DISABLED_ACTIONS: Partial<Record<number, LabTitikPantauAction[]>> = {
	[STATUS.ACTIVE]: ['activate'],
	[STATUS.INACTIVE]: ['deactivate']
};

export const QUERY_KEYS = {
	all: ['lab-titik-pantau'] as const,
	list: () => [...QUERY_KEYS.all, 'list'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const
} as const;

export const INITIAL_DEFAULT_VALUES: LabTitikPantauCreateInput = {
	nama: '',
	alamat: '',
	latitude: null,
	longitude: null
};
