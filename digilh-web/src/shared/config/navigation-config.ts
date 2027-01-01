import { KEUANGAN_MENU } from './navigation/keuangan';
import { LAYANAN_PUBLIK_MENU } from './navigation/layanan';
import { PERENCANAAN_MENU } from './navigation/perencanaan';
import { SITES_MENU } from './navigation/sistem';
import { UMUM_MENU } from './navigation/umum';

export type { NavItem, NavSubItem } from './navigation/types';

export const MENU_ITEMS = [
	{ label: 'Umum & Tata Usaha', items: UMUM_MENU, key: 'umum' },
	{
		label: 'Perencanaan & Keuangan',
		items: [...PERENCANAAN_MENU, ...KEUANGAN_MENU],
		key: 'perencanaan-keuangan'
	},
	{ label: 'Layanan Publik & Lab', items: LAYANAN_PUBLIK_MENU, key: 'layanan' },
	{ label: 'Pengaturan Sistem', items: SITES_MENU, key: 'sistem' }
];
