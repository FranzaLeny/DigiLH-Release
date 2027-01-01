import {
	ActivityIcon,
	Building2Icon,
	FlaskConicalIcon,
	MessageSquareIcon,
	UsersIcon
} from 'lucide-react';

import { ACTIVITY_MENU, LABORATORIUM_MENU, LAYANAN_MENU } from './layanan';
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
	{ icon: MessageSquareIcon, title: 'Layanan', subItems: LAYANAN_MENU },
	{
		icon: FlaskConicalIcon,
		title: 'Laboratorium',
		description:
			'Pengelolaan layanan pengujian laboratorium lingkungan, master parameter, baku mutu, titik pantau, dan LHU.',
		keywords: [
			'laboratorium',
			'lab lingkungan',
			'uji air',
			'lhu',
			'indeks pencemaran',
			'baku mutu',
			'titik pantau'
		],
		subItems: LABORATORIUM_MENU
	},
	{ icon: ActivityIcon, title: 'Aktifitas', subItems: ACTIVITY_MENU },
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
