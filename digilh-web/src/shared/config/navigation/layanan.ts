import { ActivityIcon, FlaskConicalIcon, MessageSquareIcon } from 'lucide-react';

import type { NavItem, NavSubItem } from './types';

export const LAYANAN_MENU: NavSubItem[] = [
	{
		title: 'Berita & Publikasi',
		url: '/layanan/berita',
		access: ['berita', ['list']],
		description:
			'Manajemen artikel berita, rilis kegiatan, siaran pers, dan publikasi informasi dinas.',
		keywords: [
			'berita',
			'publikasi',
			'artikel',
			'kabar',
			'rilis pers',
			'postingan',
			'informasi publik'
		]
	},
	{
		title: 'Data Layanan',
		url: '/layanan/publik',
		access: ['layanan_publik', ['list']],
		description:
			'Katalog layanan publik dinas, maklumat pelayanan, persyaratan izin, dan alur prosedur.',
		keywords: ['layanan publik', 'katalog layanan', 'maklumat', 'sop layanan', 'pelayanan masyarakat']
	},
	{
		title: 'Pengaduan',
		url: '/layanan/pengaduan',
		access: ['pengaduan', ['list']],
		description:
			'Rekapitulasi dan tindak lanjut laporan pengaduan, kritik, saran, serta aduan masyarakat.',
		keywords: [
			'pengaduan',
			'aduan',
			'lapor',
			'keluhan',
			'aspirasi',
			'tindak lanjut aduan',
			'masyarakat'
		]
	},
	{
		title: 'Dokumen Publik',
		url: '/layanan/dokumen',
		access: ['dokumen_publik', ['list']],
		description:
			'Repositori arsip dokumen publik, regulasi peraturan bupati/daerah, dan keterbukaan informasi.',
		keywords: [
			'dokumen publik',
			'unduhan',
			'peraturan',
			'perda',
			'perbup',
			'sop',
			'ppid',
			'laporan publik'
		]
	},
	{
		title: 'Tanya Jawab (FAQ)',
		url: '/layanan/faq',
		access: ['faq', ['list']],
		description: 'Pengelolaan daftar pertanyaan umum (FAQ) dan jawaban seputar layanan instansi.',
		keywords: ['faq', 'tanya jawab', 'pertanyaan umum', 'bantuan', 'informasi tanya jawab']
	}
];

export const LABORATORIUM_MENU: NavSubItem[] = [
	{
		title: 'Permohonan Uji',
		url: '/layanan/lab/permohonan',
		access: ['lab_permohonan', ['list']],
		description:
			'Pendaftaran permohonan pengujian sampel lingkungan internal dinas maupun pihak ketiga dan kalkulasi biaya retribusi.',
		keywords: [
			'permohonan uji',
			'pendaftaran sampel',
			'retribusi laboratorium',
			'uji kualitas air',
			'pihak ketiga'
		]
	},
	{
		title: 'Pengujian & LHU',
		url: '/layanan/lab/pengujian',
		access: ['lab_pengujian', ['list']],
		description:
			'Pencatatan hasil analisis laboratorium, kalkulasi Indeks Pencemaran (Pij), dan pencetakan Laporan Hasil Uji (LHU).',
		keywords: [
			'pengujian laboratorium',
			'lhu',
			'laporan hasil uji',
			'indeks pencemaran',
			'pij',
			'kualitas air'
		]
	},
	{
		title: 'Titik Pantau',
		url: '/layanan/lab/titik-pantau',
		access: ['lab_titik_pantau', ['list']],
		description:
			'Master titik pantau badan air (sungai, danau, mata air, pesisir) dan koordinat lokasi pengamatan lingkungan.',
		keywords: [
			'titik pantau',
			'lokasi sampel',
			'badan air',
			'sungai',
			'mata air',
			'koordinat pemantauan'
		]
	},
	{
		title: 'Master Parameter',
		url: '/layanan/lab/parameter',
		access: ['lab_parameter', ['list']],
		description:
			'Master parameter uji kualitas lingkungan (fisika, kimia, mikrobiologi), metode analisis SNI, tarif retribusi, dan standar baku mutu.',
		keywords: [
			'parameter uji',
			'metode analisis',
			'sni',
			'tarif retribusi',
			'instruksi kerja',
			'parameter lingkungan',
			'baku mutu',
			'ambang batas',
			'pp 22 2021',
			'permenlhk'
		]
	}
];

export const ACTIVITY_MENU: NavSubItem[] = [
	{
		title: 'Program Unggulan',
		url: '/layanan/program',
		access: ['program', ['list']],
		description:
			'Pengelolaan data dan dokumentasi pelaksanaan program-program kerja prioritas dinas.',
		keywords: [
			'program unggulan',
			'program kerja',
			'agenda prioritas',
			'inisiatif dinas',
			'kegiatan unggulan'
		]
	},
	{
		title: 'Kinerja Lingkungan',
		url: '/layanan/kinerja',
		access: ['kinerja', ['list']],
		description:
			'Publikasi Indeks Kualitas Lingkungan Hidup (IKLH), hasil uji lab, dan data lingkungan.',
		keywords: [
			'kinerja lingkungan',
			'iklh',
			'kualitas air',
			'kualitas udara',
			'lingkungan hidup',
			'pemantauan'
		]
	}
];

export const LAYANAN_PUBLIK_MENU: NavItem[] = [
	{
		icon: MessageSquareIcon,
		title: 'Layanan',
		description:
			'Pengelolaan berita dan publikasi, katalog layanan publik, pengaduan masyarakat, dokumen publik, dan tanya jawab (FAQ).',
		keywords: [
			'layanan',
			'layanan publik',
			'berita',
			'publikasi',
			'pengaduan',
			'dokumen publik',
			'faq'
		],
		subItems: LAYANAN_MENU
	},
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
	{
		icon: ActivityIcon,
		title: 'Program & Kinerja',
		description:
			'Pengelolaan dokumentasi program unggulan dan publikasi kinerja lingkungan hidup daerah (IKLH).',
		keywords: [
			'program & kinerja',
			'program unggulan',
			'kinerja lingkungan',
			'iklh',
			'lingkungan hidup'
		],
		subItems: ACTIVITY_MENU
	}
];
