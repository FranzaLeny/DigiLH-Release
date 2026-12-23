import {
	ActivityIcon,
	Building2Icon,
	CalendarIcon,
	FileCheckIcon,
	FileSpreadsheetIcon,
	FlaskConicalIcon,
	FolderIcon,
	LayersIcon,
	LayoutDashboardIcon,
	type LucideIcon,
	MailIcon,
	MessageSquareIcon,
	UsersIcon
} from 'lucide-react';

import type { StatementPermission } from '@/features/sistem/auth/auth-access';

export type NavSubItem = {
	title: string;
	url: string;
	description?: string;
	keywords?: string[];
	access?: StatementPermission;
	isTodo?: boolean;
};

export type NavItem =
	| {
			icon?: LucideIcon;
			title: string;
			url: string;
			description?: string;
			keywords?: string[];
			access?: StatementPermission;
			isTodo?: boolean;
	  }
	| {
			icon?: LucideIcon;
			title: string;
			defaultOpen?: boolean;
			description?: string;
			keywords?: string[];
			subItems: NavSubItem[];
			access?: StatementPermission;
			isTodo?: boolean;
	  };

const UMUM_MENU: NavItem[] = [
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
				title: 'Nota Dinas Perjalanan Dinas',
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
				title: 'Rekapitulasi Perjalanan Dinas',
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
			'Pencatatan surat keluar, surat masuk, surat pengantar, buku register surat tugas/SPD, serta pengelolaan penomoran surat.',
		keywords: [
			'agenda surat',
			'penomoran surat',
			'registrasi surat',
			'persuratan',
			'tata naskah',
			'penomoran'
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
			}
		]
	},
	{
		icon: FolderIcon,
		title: 'Data Umum',
		description:
			'Master data kepegawaian, kop surat, klasifikasi surat, penomoran surat, jenis naskah, pangkat golongan, dan SKPD.',
		keywords: [
			'data umum',
			'master data',
			'kepegawaian',
			'tata usaha',
			'jenis naskah',
			'penomoran surat'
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
				title: 'Pangkat Golongan',
				url: '/umum/pangkat-golongan',
				access: ['pangkat_golongan', ['list']],
				description:
					'Master referensi jenjang pangkat, golongan, dan ruang kepegawaian aparatur sipil negara.',
				keywords: ['pangkat', 'golongan', 'ruang', 'eselon', 'jenjang karir', 'pangkat asn', 'grade']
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
				access: ['penomoran', ['list']],
				description:
					'Master jenis naskah dinas beserta kode dan pengaturan penomoran terpusat untuk penomoran surat.',
				keywords: ['jenis naskah', 'naskah dinas', 'master naskah', 'penomoran surat', 'penomoran']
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

const PERENCANAAN_MENU: NavItem[] = [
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

const KEUANGAN_MENU: NavItem[] = [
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

const LAYANAN_MENU: NavSubItem[] = [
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

const LABORATORIUM_MENU: NavSubItem[] = [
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

const ACTIVITY_MENU: NavSubItem[] = [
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

const SITES_MENU: NavItem[] = [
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

export const MENU_ITEMS = [
	{ label: 'Umum & Tata Usaha', items: UMUM_MENU, key: 'umum' },
	{ label: 'Perencanaan', items: PERENCANAAN_MENU, key: 'perencanaan' },
	{ label: 'Keuangan', items: KEUANGAN_MENU, key: 'keuangan' },
	{ label: 'Pengaturan Sistem', items: SITES_MENU, key: 'sistem' }
];
