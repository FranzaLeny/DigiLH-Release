import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { OutputCreateSchema, OutputKategoriCreateSchema } from './schema';

export const API_PATH = '/layanan/dokumen';

export const QUERY_KEYS = {
	all: ['dokumen-publik'] as const,
	list: () => [...QUERY_KEYS.all, 'list'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const,
	kategori: () => [...QUERY_KEYS.all, 'kategori'] as const,
	kategoriDetail: (id: string) => [...QUERY_KEYS.all, 'kategori', id] as const
} as const;

export const ACCESS = 'dokumen_publik';
export const ACCESS_KATEGORI = 'kategori_dokumen' as const;

export const KATEGORI_ACTIONS = ['create', 'list', 'view', 'edit', 'delete'] as const;
export type KategoriDokumenAction = (typeof KATEGORI_ACTIONS)[number];
export const KATEGORI_ACTIONS_PERMISSION: Record<
	KategoriDokumenAction,
	Statement<'kategori_dokumen'>
> = { create: 'create', list: 'list', view: 'get', edit: 'update', delete: 'delete' };

export const ACTIONS = [
	'create',
	'list',
	'view',
	'edit',
	'publish',
	'archive',
	'draft',
	'delete'
] as const;

export type DokumenPublikAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'dokumen_publik'>;

export const ACTIONS_PERMISSION: Record<DokumenPublikAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	list: 'list',
	publish: 'publish',
	archive: 'publish',
	draft: 'publish'
};

export const STATUS_DOKUMEN_PUBLIK = [STATUS.DRAFT, STATUS.PUBLISHED, STATUS.ARCHIVED];

export const DISABLED_ACTIONS: Partial<Record<number, DokumenPublikAction[]>> = {
	[STATUS.DRAFT]: ['draft'],
	[STATUS.PUBLISHED]: ['publish', 'edit', 'delete'],
	[STATUS.ARCHIVED]: ['archive', 'edit', 'delete']
};

export const TITLE = 'Dokumen Publik';

export const TITLES: Record<DokumenPublikAction | 'list' | 'createKategori' | 'confirm', string> = {
	list: `Daftar ${TITLE}`,
	create: `Buat ${TITLE}`,
	createKategori: 'Tambah Kategori Dokumen',
	view: `Detail ${TITLE}`,
	edit: `Ubah ${TITLE}`,
	delete: `Hapus ${TITLE}`,
	publish: `Publikasikan ${TITLE}`,
	archive: `Arsipkan ${TITLE}`,
	draft: `Kembalikan ke Draft ${TITLE}`,
	confirm: `Konfirmasi ${TITLE}`
};

export const PATHNAME = '/layanan/dokumen' as Route;

export const INITIAL_DEFAULT_VALUES: OutputCreateSchema = {
	judul: '',
	kategoriId: '',
	nomorDokumen: '',
	tahun: new Date().getFullYear().toString(),
	deskripsi: '',
	fileUrl: '',
	fileTipe: '',
	fileUkuran: '',
	fileSizeBytes: null,
	apakahUnggulan: false
};

export const INITIAL_KATEGORI_DEFAULT_VALUES: OutputKategoriCreateSchema = {
	nama: '',
	deskripsi: '',
	urutan: 0
};
