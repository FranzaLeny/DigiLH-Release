import { KEUANGAN_MENU } from './navigation/keuangan';
import { PERENCANAAN_MENU } from './navigation/perencanaan';
import { SITES_MENU } from './navigation/sistem';
import { UMUM_MENU } from './navigation/umum';

export type { NavItem, NavSubItem } from './navigation/types';

export const MENU_ITEMS = [
	{ label: 'Umum & Tata Usaha', items: UMUM_MENU, key: 'umum' },
	{ label: 'Perencanaan', items: PERENCANAAN_MENU, key: 'perencanaan' },
	{ label: 'Keuangan', items: KEUANGAN_MENU, key: 'keuangan' },
	{ label: 'Pengaturan Sistem', items: SITES_MENU, key: 'sistem' }
];
