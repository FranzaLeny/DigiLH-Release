import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';

export const API_PATH = '/layanan/faq';

export const QUERY_KEYS = {
	all: ['faq'] as const,
	list: () => [...QUERY_KEYS.all, 'list'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const
} as const;

export const ACCESS = 'faq';

export const ACTIONS = [
	'create',
	'list',
	'view',
	'edit',
	'delete',
	'activate',
	'deactivate',
	'draft',
	'archive'
] as const;

export type FaqAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'faq'>;

export const ACTIONS_PERMISSION: Record<FaqAction, AccessPermission> = {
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

export const STATUS_FAQ = [STATUS.DRAFT, STATUS.ACTIVE, STATUS.ARCHIVED];

export const DISABLED_ACTIONS: Partial<Record<number, FaqAction[]>> = {
	[STATUS.DRAFT]: ['deactivate', 'draft', 'archive'],
	[STATUS.INACTIVE]: ['deactivate', 'draft', 'archive', 'edit'],
	[STATUS.ACTIVE]: ['activate', 'delete'],
	[STATUS.ARCHIVED]: ['archive', 'edit', 'delete', 'deactivate']
};

export const TITLE = 'FAQ / Tanya Jawab';

export const TITLES: Record<FaqAction | 'confirm', string> = {
	list: `Daftar ${TITLE}`,
	create: `Tambah ${TITLE}`,
	view: `Detail ${TITLE}`,
	edit: `Ubah ${TITLE}`,
	delete: `Hapus ${TITLE}`,
	activate: `Aktifkan ${TITLE}`,
	deactivate: `Nonaktifkan ${TITLE}`,
	draft: `Kembalikan ${TITLE} ke Draft`,
	archive: `Arsipkan ${TITLE}`,
	confirm: `Konfirmasi ${TITLE}`
};

export const PATHNAME: Route = '/layanan/faq';

export const INITIAL_DEFAULT_VALUES = {
	pertanyaan: '',
	jawaban: '',
	kategori: 'Umum',
	urutan: 0,
	status: STATUS.ACTIVE
};

export const KATEGORI_FAQ_OPTIONS = [
	{ value: 'Umum', label: 'Umum' },
	{ value: 'Pengaduan & Penanganan Kasus', label: 'Pengaduan & Penanganan Kasus' },
	{ value: 'Perizinan Lingkungan & AMDAL', label: 'Perizinan Lingkungan & AMDAL' },
	{ value: 'Persampahan & Retribusi Kebersihan', label: 'Persampahan & Retribusi Kebersihan' },
	{ value: 'Keanekaragaman Hayati & Konservasi', label: 'Keanekaragaman Hayati & Konservasi' }
];
