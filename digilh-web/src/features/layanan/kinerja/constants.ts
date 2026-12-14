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
	'archive'
] as const;

export type KinerjaAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'kinerja'>;

export const ACTIONS_PERMISSION: Record<KinerjaAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	list: 'list',
	activate: 'update',
	deactivate: 'update',
	draft: 'update',
	archive: 'update'
};

export const STATUS_KINERJA = [STATUS.DRAFT, STATUS.ACTIVE, STATUS.ARCHIVED];

export const DISABLED_ACTIONS: Partial<Record<number, KinerjaAction[]>> = {
	[STATUS.DRAFT]: ['deactivate', 'draft', 'archive'],
	[STATUS.INACTIVE]: ['deactivate', 'draft', 'archive', 'edit'],
	[STATUS.ACTIVE]: ['activate', 'delete'],
	[STATUS.ARCHIVED]: ['archive', 'edit', 'delete', 'deactivate']
};

export const ACCESS = 'kinerja';

export const TITLES: Record<KinerjaAction | 'confirm', string> = {
	delete: 'Hapus Kinerja',
	edit: 'Ubah Kinerja',
	view: 'Detail Kinerja',
	create: 'Tambah Kinerja',
	list: 'Kinerja & Indikator Lingkungan',
	activate: 'Aktifkan Kinerja',
	deactivate: 'Nonaktifkan Kinerja',
	draft: 'Kembalikan Kinerja ke Draft',
	archive: 'Arsipkan Kinerja',
	confirm: 'Konfirmasi Kinerja'
};

export const PATHNAME: Route = '/layanan/kinerja';

export const API_PATH = '/layanan/kinerja';

export const QUERY_KEYS = {
	all: ['kinerja'] as const,
	list: () => [...QUERY_KEYS.all, 'list'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const
} as const;

export const INITIAL_DEFAULT_VALUES = {
	kode: '',
	judul: '',
	deskripsi: '',
	nilai: '',
	nilaiNumerik: null,
	satuan: 'Poin',
	statusLabel: 'Baik',
	statusColor: 'emerald',
	targetNilai: null,
	periode: '',
	sumberData: 'DLH Lembata',
	urutan: 0,
	status: STATUS.ACTIVE
};

export const STATUS_COLOR_OPTIONS = [
	{ value: 'emerald', label: 'Emerald (Hijau / Baik)' },
	{ value: 'blue', label: 'Blue (Biru / Sedang)' },
	{ value: 'amber', label: 'Amber (Kuning / Perhatian)' },
	{ value: 'rose', label: 'Rose (Merah / Kurang)' }
];
