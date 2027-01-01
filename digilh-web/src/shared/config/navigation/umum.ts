import {
	CalendarIcon,
	FileCheckIcon,
	FolderIcon,
	LayoutDashboardIcon,
	MailIcon
} from 'lucide-react';

import type { NavItem } from './types';

export const UMUM_MENU: NavItem[] = [
	{
		icon: LayoutDashboardIcon,
		title: 'Dashboard',
		url: '/dashboard',
		description:
			'Ringkasan statistik, monitoring aktivitas harian, dan ringkasan operasional sistem.',
		keywords: [
			'dashboard',
			'beranda',
			'home',
			'statistik',
			'ringkasan',
			'overview',
			'monitoring',
			'grafik',
			'metrik'
		]
	},
	{
		icon: CalendarIcon,
		title: 'Presensi',
		description:
			'Pengelolaan modul kehadiran pegawai, geofence, jadwal libur, dan pelaporan presensi.',
		keywords: ['presensi', 'absensi', 'kehadiran', 'ceklok', 'absen', 'tata usaha'],
		subItems: [
			{
				title: 'Log Presensi',
				url: '/umum/presensi/log',
				access: ['presensi_log', ['listOwned']],
				description:
					'Riwayat dan rekap data presensi kehadiran pegawai, waktu masuk, pulang, dan keterlambatan.',
				keywords: [
					'presensi',
					'absensi',
					'log presensi',
					'kehadiran',
					'ceklok',
					'check-in',
					'check-out',
					'rekap absen'
				]
			},
			{
				title: 'Pengaturan Geofence',
				url: '/umum/presensi/pengaturan',
				access: ['presensi_pengaturan', ['list']],
				description:
					'Konfigurasi radius lokasi kantor, koordinat GPS geofence, dan toleransi jarak presensi mobile.',
				keywords: [
					'geofence',
					'lokasi',
					'radius presensi',
					'koordinat',
					'gps',
					'area kantor',
					'batas absen'
				]
			},
			{
				title: 'Hari Libur',
				url: '/umum/presensi/hari-libur',
				access: ['presensi_hari_libur', ['list']],
				description:
					'Manajemen kalender hari libur nasional, cuti bersama, dan hari libur operasional instansi.',
				keywords: ['hari libur', 'cuti bersama', 'tanggal merah', 'kalender libur', 'libur nasional']
			},
			{
				title: 'Pengajuan Absen',
				url: '/umum/presensi/absen',
				access: ['presensi_absen', ['list']],
				description:
					'Pengajuan dan persetujuan izin pegawai, cuti tahunan, sakit, serta dispensasi dinas.',
				keywords: [
					'pengajuan absen',
					'izin',
					'cuti',
					'sakit',
					'dispensasi',
					'permohonan cuti',
					'form izin'
				]
			},
			{
				title: 'Laporan Harian',
				url: '/umum/presensi/report/harian',
				access: ['presensi_log', ['list']],
				description:
					'Rekapitulasi laporan kehadiran, absensi, dan ketidakhadiran seluruh pegawai per hari.',
				keywords: ['laporan harian', 'rekap harian', 'presensi hari ini', 'absen harian', 'cetak absen']
			},
			{
				title: 'Laporan Bulanan',
				url: '/umum/presensi/report/bulanan',
				access: ['presensi_log', ['list']],
				description:
					'Rekapitulasi akumulasi jam kerja, potongan keterlambatan, dan kehadiran bulanan pegawai.',
				keywords: [
					'laporan bulanan',
					'rekap bulanan',
					'akumulasi jam kerja',
					'rekapitulasi absen',
					'presensi bulanan'
				]
			}
		]
	},
	{
		icon: FileCheckIcon,
		title: 'Perjalanan Dinas',
		description:
			'Pengelolaan Nota Dinas Perjalanan Dinas, surat perintah tugas kedinasan, Surat Perjalanan Dinas (SPPD/SPD), serta rekapitulasi perjalanan dinas.',
		keywords: [
			'perjalanan dinas',
			'nota dinas',
			'nota dinas perjalanan dinas',
			'surat perintah tugas',
			'surat tugas',
			'spd',
			'sppd',
			'rekap perjalanan dinas'
		],
		subItems: [
			{
				title: 'Surat Tugas / SPD',
				url: '/umum/surat/perjalanan-dinas',
				access: ['perjalanan_dinas', ['list']],
				description:
					'Pengelolaan surat perintah tugas kedinasan dan Surat Perjalanan Dinas (SPPD/SPD).',
				keywords: [
					'surat perintah tugas',
					'surat tugas',
					'surat perintah perjalanan dinas',
					'spd',
					'sppd',
					'perjalanan dinas',
					'dinas luar',
					'tugas kantor',
					'biaya dinas'
				]
			},
			{
				title: 'Nota Dinas PD',
				url: '/umum/surat/nota-dinas-pd',
				access: ['nota_dinas_pd', ['list']],
				description:
					'Pembuatan draft, registrasi nomor Surat Keluar, dan unduh Word Nota Dinas Perjalanan Dinas sesuai Lampiran I.a Perbup Lembata Nomor 42 Tahun 2025.',
				keywords: [
					'nota dinas',
					'nota dinas perjalanan dinas',
					'perjalanan dinas',
					'spd',
					'spt',
					'lampiran ia'
				]
			},
			{
				title: 'Rekapitulasi PD',
				url: '/umum/surat/rekap-perjalanan-dinas',
				access: ['perjalanan_dinas', ['list']],
				description:
					'Rekapitulasi perjalanan dinas per pegawai berdasarkan SKPD, tahun, rentang tanggal, dan status.',
				keywords: [
					'rekap perjalanan dinas',
					'rekapitulasi perjalanan dinas',
					'rekap sppd',
					'rekap surat tugas',
					'perjalanan dinas'
				]
			}
		]
	},
	{
		icon: MailIcon,
		title: 'Persuratan',
		description:
			'Pencatatan surat keluar, surat masuk, surat pengantar, cetak buku agenda surat, serta master kop surat, klasifikasi surat, penomoran surat, dan jenis naskah.',
		keywords: [
			'agenda surat',
			'penomoran surat',
			'registrasi surat',
			'persuratan',
			'tata naskah',
			'penomoran',
			'kop surat',
			'klasifikasi surat',
			'jenis naskah'
		],
		subItems: [
			{
				title: 'Register Surat Keluar',
				url: '/umum/surat/keluar',
				access: ['surat_keluar', ['list']],
				description:
					'Pencatatan agenda surat dinas keluar, penomoran naskah, dan pengarsipan surat resmi.',
				keywords: [
					'agenda',
					'surat keluar',
					'registrasi surat',
					'register surat',
					'agenda surat',
					'arsip surat',
					'nomor surat',
					'naskah dinas'
				]
			},
			{
				title: 'Register Surat Masuk',
				url: '/umum/surat/masuk',
				access: ['surat_masuk', ['list']],
				description:
					'Pencatatan agenda surat masuk, penomoran agenda, snapshot penerima, dan cetak lembar disposisi.',
				keywords: [
					'surat masuk',
					'agenda surat masuk',
					'disposisi',
					'lembar disposisi',
					'penerimaan surat',
					'arsip surat'
				]
			},
			{
				title: 'Surat Pengantar',
				url: '/umum/surat/pengantar',
				access: ['surat_pengantar', ['list']],
				description:
					'Pembuatan Surat Keluar berjenis Surat Pengantar (penomoran Surat Keluar), tanda terima, dan cetak resmi sesuai Permendagri Nomor 1 Tahun 2023.',
				keywords: [
					'surat pengantar',
					'pengantar',
					'kirim naskah',
					'kirim dokumen',
					'tanda terima',
					'agenda surat pengantar'
				]
			},
			{
				title: 'Cetak Buku Agenda Surat',
				url: '/umum/surat/agenda',
				access: ['surat_keluar', ['list']],
				description:
					'Laporan agenda surat keluar, surat masuk, perjalanan dinas, SK, dan LHU per SKPD dan tahun anggaran.',
				keywords: [
					'agenda surat keluar',
					'agenda surat masuk',
					'agenda surat',
					'report surat keluar',
					'report surat masuk',
					'laporan agenda',
					'cetak agenda',
					'export agenda'
				]
			},
			{
				title: 'Kop Surat',
				url: '/umum/kop-surat',
				access: ['kop_surat', ['list']],
				description:
					'Pengaturan template kop surat instansi, logo daerah, alamat kantor, dan tata letak persuratan.',
				keywords: ['kop surat', 'template surat', 'header surat', 'logo dinas', 'format kop']
			},
			{
				title: 'Klasifikasi Surat',
				url: '/umum/surat/klasifikasi',
				access: ['surat_klasifikasi', ['list']],
				description:
					'Daftar kode klasifikasi surat, indeks urusan naskah dinas, dan pengelompokan arsip daerah.',
				keywords: [
					'klasifikasi surat',
					'kode klasifikasi',
					'indeks surat',
					'kode arsip',
					'tata naskah dinas'
				]
			},
			{
				title: 'Penomoran Surat',
				url: '/umum/penomoran',
				access: ['penomoran', ['list']],
				description:
					'Pengelolaan penomoran surat dokumen per SKPD, jenis naskah, tahun, nomor urut, dan template format nomor.',
				keywords: [
					'penomoran surat',
					'penomoran',
					'format nomor',
					'template nomor',
					'nomor urut',
					'penomoran otomatis',
					'agenda'
				]
			},
			{
				title: 'Jenis Naskah',
				url: '/umum/penomoran/jenis-naskah',
				access: ['jenis_naskah', ['list']],
				description:
					'Master jenis naskah dinas beserta kode dan pengaturan penomoran terpusat untuk penomoran surat.',
				keywords: ['jenis naskah', 'naskah dinas', 'master naskah', 'penomoran surat', 'penomoran']
			}
		]
	},
	{
		icon: FolderIcon,
		title: 'Data Umum',
		description: 'Master data kepegawaian, pangkat golongan, dan SKPD.',
		keywords: [
			'data umum',
			'master data',
			'kepegawaian',
			'tata usaha',
			'pegawai',
			'pangkat golongan',
			'skpd'
		],
		subItems: [
			{
				title: 'Pegawai',
				url: '/umum/pegawai',
				access: ['pegawai', ['list']],
				description:
					'Master biodata aparatur sipil negara (ASN/PPPK/Non-ASN), NIP, jabatan, dan struktur kepegawaian.',
				keywords: [
					'pegawai',
					'asn',
					'pns',
					'pppk',
					'sdm',
					'biodata',
					'nip',
					'daftar pegawai',
					'staff',
					'tenaga kerja'
				]
			},
			{
				title: 'Pangkat Golongan',
				url: '/umum/pangkat-golongan',
				access: ['pangkat_golongan', ['list']],
				description:
					'Master referensi jenjang pangkat, golongan, dan ruang kepegawaian aparatur sipil negara.',
				keywords: ['pangkat', 'golongan', 'ruang', 'eselon', 'jenjang karir', 'pangkat asn', 'grade']
			},
			{
				title: 'SKPD',
				url: '/umum/skpd',
				access: ['skpd', ['list']],
				description:
					'Master data Satuan Kerja Perangkat Daerah (SKPD), dinas, dan unit organisasi pemerintahan.',
				keywords: [
					'skpd',
					'opd',
					'perangkat daerah',
					'organisasi perangkat daerah',
					'satuan kerja',
					'instansi'
				]
			}
		]
	}
];
