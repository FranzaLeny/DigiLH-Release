import { CalendarIcon, FileSpreadsheetIcon, LayersIcon } from 'lucide-react';

import type { NavItem } from './types';

export const PERENCANAAN_MENU: NavItem[] = [
	{
		icon: FileSpreadsheetIcon,
		title: 'RKA',
		description:
			'Pengelolaan siklus perencanaan Rencana Kerja dan Anggaran (RKA) SKPD dan cetak laporan.',
		keywords: ['rka', 'anggaran', 'perencanaan anggaran', 'rencana kerja anggaran'],
		subItems: [
			{
				title: 'Jadwal RKA',
				url: '/perencanaan/rka/jadwal',
				access: ['prnc_rka_jadwal', ['list']],
				description:
					'Penjadwalan tahapan penyusunan dan batas waktu penginputan Rencana Kerja dan Anggaran (RKA).',
				keywords: [
					'jadwal rka',
					'rka',
					'jadwal perencanaan',
					'tahapan rka',
					'timeline anggaran',
					'input rka'
				]
			},
			{
				title: 'Pagu SKPD',
				url: '/perencanaan/rka/skpd',
				access: ['prnc_rka_skpd', ['list']],
				description:
					'Penetapan plafon batas pagu indikatif dan definitif belanja anggaran per SKPD/OPD.',
				keywords: ['pagu skpd', 'pagu anggaran', 'plafon anggaran', 'alokasi pagu', 'anggaran opd']
			},
			{
				title: 'Sub Kegiatan',
				url: '/perencanaan/rka/sub-kegiatan',
				access: ['prnc_rka_sub_giat', ['list']],
				description:
					'Perincian anggaran sub kegiatan, rincian objek belanja, dan rincian keluaran program.',
				keywords: [
					'sub kegiatan rka',
					'rka sub giat',
					'belanja rka',
					'rincian belanja',
					'anggaran sub kegiatan'
				]
			},
			{
				title: 'TAPD',
				url: '/perencanaan/tapd',
				access: ['prnc_tapd', ['list']],
				description:
					'Manajemen keanggotaan dan penugasan Tim Anggaran Pemerintah Daerah dalam evaluasi RKA.',
				keywords: ['tapd', 'tim anggaran', 'verifikator anggaran', 'pemerintah daerah', 'tim evaluasi']
			},
			{
				title: 'Cetak RKA',
				url: '/perencanaan/rka/laporan',
				access: ['prnc_rka_sub_giat', ['get']],
				description:
					'Cetak dan ekspor formulir dokumen standar RKA SKPD, RKA Belanja, dan RKA Pendapatan.',
				keywords: [
					'cetak rka',
					'laporan rka',
					'unduh rka',
					'formulir rka',
					'print rka',
					'dokumen anggaran'
				]
			}
		]
	},
	{
		icon: LayersIcon,
		title: 'Data Perencanaan',
		description:
			'Master data akun rekening standar (BAS), standar satuan harga, satuan, dan sumber dana.',
		keywords: ['data perencanaan', 'master perencanaan', 'bas', 'ssh', 'satuan harga'],
		subItems: [
			{
				title: 'Akun',
				url: '/perencanaan/akun',
				access: ['prnc_akun', ['list']],
				description:
					'Bagan Akun Standar (BAS), kode rekening belanja, pendapatan, dan pembiayaan daerah.',
				keywords: [
					'akun',
					'kode rekening',
					'bas',
					'bagan akun standar',
					'rekening belanja',
					'kode belanja'
				]
			},
			{
				title: 'Standar Harga',
				url: '/perencanaan/standar-harga',
				access: ['prnc_standar_harga', ['list']],
				description:
					'Standar Satuan Harga (SSH), HSPK, ASB, dan SBU sebagai batas tertinggi harga perencanaan.',
				keywords: [
					'standar harga',
					'ssh',
					'hspk',
					'asb',
					'sbu',
					'satuan harga',
					'harga acuan',
					'satuan biaya'
				]
			},
			{
				title: 'Satuan',
				url: '/perencanaan/satuan',
				access: ['prnc_satuan', ['list']],
				description:
					'Master daftar satuan ukur barang, jasa, dan volume pekerjaan (misal: Unit, Rim, Bulan, Paket).',
				keywords: ['satuan', 'satuan ukur', 'unit satuan', 'satuan barang', 'master satuan']
			},
			{
				title: 'Sumber Dana',
				url: '/perencanaan/sumber-dana',
				access: ['prnc_sumber_dana', ['list']],
				description: 'Master klasifikasi sumber dana penerimaan daerah (DAU, DAK, PAD, DBH, Hibah).',
				keywords: [
					'sumber dana',
					'dau',
					'dak',
					'pad',
					'dbh',
					'pendapatan daerah',
					'dana transfer',
					'pembiayaan'
				]
			},
			{
				title: 'Tahapan',
				url: '/perencanaan/tahapan',
				access: ['prnc_tahapan', ['list']],
				description:
					'Referensi tahapan siklus anggaran (Murni/Awal, Rancangan, dan Anggaran Perubahan).',
				keywords: [
					'tahapan',
					'tahapan anggaran',
					'anggaran perubahan',
					'rka murni',
					'siklus perencanaan'
				]
			},
			{ title: 'Program', url: '/perencanaan/program', isTodo: true },
			{ title: 'Kegiatan', url: '/perencanaan/giat', isTodo: true },
			{ title: 'Data Sub Kegiatan', url: '/perencanaan/sub-kegiatan', isTodo: true }
		]
	},
	{
		icon: CalendarIcon,
		title: 'Renja',
		isTodo: true,
		subItems: [
			{ title: 'Jadwal Renja', url: '/perencanaan/renja/jadwal' },
			{ title: 'Sub Kegiatan', url: '/perencanaan/renja/sub-giat' }
		]
	}
];
