import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';

export const API_PATH = '/layanan/berita';

export const QUERY_KEYS = {
	all: ['berita'] as const,
	list: () => [...QUERY_KEYS.all, 'list'] as const,
	headline: () => [...QUERY_KEYS.all, 'headline'] as const,
	popular: () => [...QUERY_KEYS.all, 'popular'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const,
	bySlug: (slug: string) => [...QUERY_KEYS.all, 'slug', slug] as const,
	kategori: () => [...QUERY_KEYS.all, 'kategori'] as const,
	kategoriDetail: (id: string) => [...QUERY_KEYS.all, 'kategori', id] as const
} as const;

export const ACCESS = 'berita';

export const ACTIONS = [
	'create',
	'list',
	'view',
	'edit',
	'publish',
	'archive',
	'draft',
	'delete',
	'submit'
] as const;

export type BeritaAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'berita'>;

export const ACTIONS_PERMISSION: Record<BeritaAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	list: 'list',
	publish: 'publish',
	archive: 'publish',
	draft: 'update',
	submit: 'update'
};

export const STATUS_BERITA = [STATUS.DRAFT, STATUS.PUBLISHED, STATUS.ARCHIVED];

export const DISABLED_ACTIONS: Partial<Record<number, BeritaAction[]>> = {
	[STATUS.DRAFT]: ['draft', 'publish'],
	[STATUS.PENDING]: ['delete', 'submit', 'edit'],
	[STATUS.PUBLISHED]: ['publish', 'delete', 'edit', 'submit'],
	[STATUS.ARCHIVED]: ['archive', 'publish', 'delete', 'submit', 'edit']
};

export const TITLE = 'Berita';

export const TITLES: Record<BeritaAction | 'list' | 'kategoriCreate', string> = {
	list: `Daftar ${TITLE}`,
	create: `Buat ${TITLE}`,
	view: `Detail ${TITLE}`,
	edit: `Ubah ${TITLE}`,
	delete: `Hapus ${TITLE}`,
	publish: `Publikasikan ${TITLE}`,
	archive: `Arsipkan ${TITLE}`,
	draft: `Kembalikan ke Draf ${TITLE}`,
	submit: `Kirim ${TITLE}`,
	kategoriCreate: 'Tambah Kategori Berita'
};

export const PATHNAME = '/layanan/berita' as Route;

export const INITIAL_DEFAULT_VALUES = {
	judul: '',
	kategoriId: '',
	waktuBaca: '',
	ringkasan: '',
	konten: { type: 'doc', content: [] } as Record<string, unknown>,
	tags: [] as string[],
	gambarSampul: null as string | null,
	captionGambar: null as string | null,
	penulis: null as string | null,
	apakahHeadline: false,
	status: STATUS.DRAFT
};

export const INITIAL_AI_DEFAULT_VALUES = {
	namaKegiatan: '',
	waktuTempat: '',
	penyelenggara: '',
	pejabatTokoh: '',
	tujuanAcara: '',
	peserta: '',
	kutipanPimpinan: '',
	tindakLanjut: '',
	catatanTambahan: ''
};

export const BERITA_AI_CACHE_KEY = 'digilh_berita_ai_generator_draft';
