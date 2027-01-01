import type { Route } from 'next';

import { STATUS } from '@/shared/constants/status';
import type { Statement } from './auth-access';
export const ACTIONS = [
	'edit',
	'delete',
	'view',
	'ban',
	'create',
	'list',
	'impersonate',
	'unban'
] as const;

export const ACCESS = 'user' as const;

export const QUERY_KEYS = {
	all: ['auth'] as const,
	mePegawai: () => [...QUERY_KEYS.all, 'me', 'pegawai'] as const,
	sessions: (id?: string) => [...QUERY_KEYS.all, 'sessions', id] as const,
	userList: () => [...QUERY_KEYS.all, 'admin-user-list'] as const,
	userDetail: (id: string) => [...QUERY_KEYS.all, 'user', id] as const
} as const;

export type UserAction = (typeof ACTIONS)[number];

export const ACTIONS_PERMISSION: Record<UserAction, Statement<typeof ACCESS>> = {
	create: 'create',
	list: 'list',
	view: 'get',
	edit: 'update',
	delete: 'delete',
	ban: 'ban',
	unban: 'ban',
	impersonate: 'impersonate'
} as const;

export const TITLES: Record<
	UserAction | 'confirm' | 'signIn' | 'forgetPassword' | 'profile',
	string
> = {
	create: 'Tambah User',
	edit: 'Ubah User',
	list: 'Data User',
	delete: 'Hapus User',
	impersonate: 'Masuk Sebagai User',
	ban: 'Blokir User',
	unban: 'Buka Blokir User',
	view: 'Detail User',
	confirm: 'Konfirmasi Pengguna',
	signIn: 'Sign In',
	forgetPassword: 'Lupa Kata Sandi',
	profile: 'Profile'
};

export const PATHNAME: Route = '/auth/user';
export const INITIAL_SIGNIN_DEFAULT_VALUES = {
	password: '',
	identifier: '',
	tahun: new Date().getFullYear(),
	rememberMe: false
};
export const INITIAL_PROFILE_DEFAULT_VALUES = { name: '' } as const;
export const INITIAL_USER_DEFAULT_VALUES = {
	name: '',
	email: '',
	password: '',
	role: ['user'] as Role[],
	status: STATUS.ACTIVE
} as const;
