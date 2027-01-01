import { FileSpreadsheetIcon } from 'lucide-react';

import type { NavItem } from './types';

export const KEUANGAN_MENU: NavItem[] = [
	{
		icon: FileSpreadsheetIcon,
		title: 'Laporan Keuangan',
		description:
			'Laporan Rencana Arus Kas (RAK) dan Surat Pertanggungjawaban (SPJ) pengeluaran belanja.',
		keywords: ['laporan keuangan', 'rak', 'spj', 'arus kas', 'pertanggungjawaban'],
		subItems: [
			{
				title: 'Laporan RAK',
				url: '/keuangan/rak/laporan',
				description:
					'Laporan dan pemantauan distribusi arus kas pengeluaran Rencana Arus Kas (RAK) belanja.',
				keywords: ['rak', 'rencana arus kas', 'arus kas', 'laporan rak', 'kas belanja', 'keuangan']
			},
			{
				title: 'Laporan SPJ',
				url: '/keuangan/spj/laporan',
				description:
					'Rekapitulasi laporan Surat Pertanggungjawaban (SPJ) administratif dan fungsional realisasi belanja.',
				keywords: [
					'spj',
					'surat pertanggungjawaban',
					'laporan spj',
					'pertanggungjawaban',
					'realisasi belanja'
				]
			}
		]
	}
];
