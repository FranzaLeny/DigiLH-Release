import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import type { GetRkaSkpdParams } from './types';

export const API_PATH = '/perencanaan/rka/skpd';
export const PATHNAME: Route = '/perencanaan/rka/skpd';

export const TITLES = {
	list: 'Pagu Belanja SKPD',
	edit: 'Ubah Batasan Pagu SKPD',
	view: 'Detail Visual Progress Pagu SKPD',
	'assign-tapd': 'Petakan TAPD'
};

export const ACTIONS = ['edit', 'view', 'list', 'assign-tapd'] as const;

export type RkaSkpdAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'prnc_rka_skpd'>;

export const ACTIONS_PERMISSION: Record<RkaSkpdAction, AccessPermission> = {
	edit: 'update',
	view: 'get',
	list: 'list',
	'assign-tapd': 'update'
};

export const ACCESS = 'prnc_rka_skpd';

export const QUERY_KEYS = {
	all: ['prnc-rka-skpd'] as const,
	list: (params?: GetRkaSkpdParams) => [...QUERY_KEYS.all, 'list', params] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const
};
