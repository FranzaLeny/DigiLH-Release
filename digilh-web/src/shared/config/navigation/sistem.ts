import { Building2Icon, UsersIcon } from 'lucide-react';

import type { NavItem, NavSubItem } from './types';

const AUTH_MENU: NavSubItem[] = [
	{
		title: 'Data Pengguna',
		url: '/auth/user',
		access: ['user', ['list']],
		description:
			'Manajemen akun sistem, pemberian role (hak akses), email, dan status aktifasi user.',
		keywords: ['user', 'pengguna', 'akun pengguna', 'manajemen user', 'role', 'hak akses', 'operator']
	},
	{ title: 'Session', url: '/auth/session', isTodo: true, access: ['user', ['list']] }
];

export const SITES_MENU: NavItem[] = [
	{ icon: UsersIcon, title: 'Pengguna', subItems: AUTH_MENU },
	{
		icon: Building2Icon,
		title: 'Profil Organisasi',
		url: '/sistem/organisasi',
		access: ['organisasi', ['get']],
		description:
			'Informasi struktur organisasi, visi misi dinas, data pejabat struktural, dan kontak kantor.',
		keywords: [
			'profil organisasi',
			'struktur organisasi',
			'visi misi',
			'tentang kami',
			'kontak dinas',
			'profil dinas'
		]
	}
];
