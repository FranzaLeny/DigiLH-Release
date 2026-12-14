import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';

export const API_PATH = '/sistem/organisasi';
export const PATHNAME: Route = '/sistem/organisasi';

export const QUERY_KEYS = {
	all: ['organisasi'] as const,
	detail: () => [...QUERY_KEYS.all, 'detail'] as const,
	subOrganisasiList: () => [...QUERY_KEYS.all, 'sub-organisasi', 'list'] as const,
	subOrganisasiDetail: (id: string) => [...QUERY_KEYS.all, 'sub-organisasi', 'detail', id] as const
} as const;

export const ACCESS_ORGANISASI = 'organisasi' as const;
export const ACCESS_SUB_ORGANISASI = 'sub_organisasi' as const;

export const ORGANISASI_ACTIONS = ['view', 'edit'] as const;
export type OrganisasiAction = (typeof ORGANISASI_ACTIONS)[number];
export type OrganisasiPermission = Statement<typeof ACCESS_ORGANISASI>;

export const ORGANISASI_ACTIONS_PERMISSION: Record<OrganisasiAction, OrganisasiPermission> = {
	view: 'get',
	edit: 'update'
};

export const ACTIONS = ['create', 'edit', 'delete', 'view', 'list'] as const;
export type SubOrganisasiAction = (typeof ACTIONS)[number];

export type SubOrganisasiPermission = Statement<typeof ACCESS_SUB_ORGANISASI>;

export const ACTIONS_PERMISSION: Record<SubOrganisasiAction, SubOrganisasiPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	list: 'list'
};

export const TITLES = {
	profil: 'Profil Organisasi & Instansi',
	subOrganisasiList: 'Struktur Bidang & Sub-Organisasi',
	subOrganisasiCreate: 'Tambah Sub-Organisasi',
	subOrganisasiEdit: 'Ubah Data Sub-Organisasi',
	subOrganisasiDetail: 'Detail Sub-Organisasi',
	subOrganisasiDelete: 'Hapus Sub-Organisasi',
	subOrganisasiConfirm: 'Konfirmasi Sub-Organisasi'
} as const;
