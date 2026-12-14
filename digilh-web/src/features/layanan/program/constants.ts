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

export type ProgramAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'program'>;

export const ACTIONS_PERMISSION: Record<ProgramAction, AccessPermission> = {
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

export const STATUS_PROGRAM = [STATUS.DRAFT, STATUS.ACTIVE, STATUS.INACTIVE, STATUS.ARCHIVED];

export const DISABLED_ACTIONS: Partial<Record<number, ProgramAction[]>> = {
	[STATUS.DRAFT]: ['deactivate', 'draft', 'archive'],
	[STATUS.INACTIVE]: ['deactivate', 'draft', 'archive', 'edit'],
	[STATUS.ACTIVE]: ['activate', 'delete'],
	[STATUS.ARCHIVED]: ['archive', 'edit', 'delete', 'deactivate']
};

export const ACCESS = 'program';

export const TITLE = 'Program Unggulan';

export const TITLES: Record<ProgramAction | 'list' | 'confirm', string> = {
	delete: 'Hapus Program Unggulan',
	edit: 'Ubah Program Unggulan',
	view: 'Detail Program Unggulan',
	create: 'Tambah Program Unggulan',
	list: 'Program Unggulan Daerah',
	activate: 'Aktifkan Program Unggulan',
	deactivate: 'Nonaktifkan Program Unggulan',
	draft: 'Kembalikan Program ke Draf',
	archive: 'Arsipkan Program Unggulan',
	confirm: 'Konfirmasi Program Unggulan'
};

export const PATHNAME: Route = '/layanan/program';

export const API_PATH = '/layanan/program';

export const QUERY_KEYS = {
	all: ['program'] as const,
	list: () => [...QUERY_KEYS.all, 'list'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const,
	bySlug: (slug: string) => [...QUERY_KEYS.all, 'slug', slug] as const
} as const;

export const INITIAL_DEFAULT_VALUES = {
	judul: '',
	kategori: '',
	highlight: '',
	ringkasan: '',
	deskripsi: '',
	gambarSampul: null as string | null,
	targetWilayah: '',
	urutan: 0,
	status: STATUS.ACTIVE
};

export const KATEGORI_PROGRAM_OPTIONS = [
	{ value: 'Kebersihan & Sanitasi', label: 'Kebersihan & Sanitasi' },
	{ value: 'Konservasi & Keanekaragaman Hayati', label: 'Konservasi & Keanekaragaman Hayati' },
	{ value: 'Edukasi & Kemitraan', label: 'Edukasi & Kemitraan' },
	{ value: 'Pengendalian Pencemaran', label: 'Pengendalian Pencemaran' },
	{ value: 'Tata Kelola Lingkungan', label: 'Tata Kelola Lingkungan' }
];
