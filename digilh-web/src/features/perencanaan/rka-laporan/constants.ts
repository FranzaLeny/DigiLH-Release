import type {
	GetLaporanBlSkpdParams,
	GetLaporanPendapatanSkpdParams,
	GetLaporanRingkasanSkpdParams,
	GetLaporanSubGiatParams,
	LapRkaTapdAnggota,
	ReportSettings
} from './types';

export const API_PATH = '/perencanaan/rka/laporan';
export const PATHNAME = '/perencanaan/rka/laporan';

export const TITLES = {
	subKegiatan: 'Laporan RKA Sub Kegiatan',
	blSubGiat: 'Laporan Belanja Sub Kegiatan',
	pendapatanSkpd: 'Laporan Pendapatan SKPD',
	blSkpd: 'Laporan Rekap Belanja SKPD',
	ringkasanSkpd: 'Laporan Ringkasan SKPD'
};

export const ACCESS = 'prnc_rka_sub_giat';

export const DEFAULT_TAPD_ANGGOTA: LapRkaTapdAnggota[] = [
	{
		id: 'default-tapd-1',
		nip: '197511112002121010',
		nama: 'Ferdinandus Diri Burin, SE., ME',
		jabatan: 'Sekretaris'
	},
	{
		id: 'default-tapd-2',
		nip: '198209202008031001',
		nama: 'Martinus Eliasmus Lamak, S.Pi.',
		jabatan: 'Anggota'
	},
	{ id: 'default-tapd-3', nip: '197805062005011016', nama: 'Lusius Kehali, SE', jabatan: 'Anggota' },
	{
		id: 'default-tapd-4',
		nip: '197810012009032007',
		nama: 'Maria Amsi Nogo, SE., MM',
		jabatan: 'Anggota'
	}
];

export const COUNT_TAPD = DEFAULT_TAPD_ANGGOTA.length;

export const QUERY_KEYS = {
	all: ['prnc-rka-laporan'] as const,
	subKegiatan: (params?: GetLaporanSubGiatParams) =>
		[...QUERY_KEYS.all, 'sub-giat', params] as const,
	pendapatan: (params?: GetLaporanPendapatanSkpdParams) =>
		[...QUERY_KEYS.all, 'pendapatan', params] as const,
	blSkpd: (params?: GetLaporanBlSkpdParams) => [...QUERY_KEYS.all, 'bl-skpd', params] as const,
	ringkasan: (params?: GetLaporanRingkasanSkpdParams) =>
		[...QUERY_KEYS.all, 'ringkasan', params] as const
};

export const DEFAULT_REPORT_SETTINGS: Omit<ReportSettings, 'tanggalTtd'> = {
	fontSize: 10.5,
	fontFamily: 'Arial, sans-serif',
	marginTop: 20,
	marginBottom: 20,
	marginLeft: 25,
	marginRight: 20,
	namaDaerah: 'KABUPATEN LEMBATA',
	paddingVertical: 2,
	paddingHorizontal: 4,
	lineHeight: 1.15,
	lokasiTtd: 'Lewoleba',
	showPembahasan: true,
	showTapd: true,
	showAs: 'murni',
	excelFormulaType: 'subtotal',
	jabatanKepalaSkpd: '',
	namaKepalaSkpd: '',
	nipKepalaSkpd: '',
	pangkatKepalaSkpd: '',
	kepalaSkpdPegawaiId: ''
};

export const LAPORAN_RKA_OPTIONS = [
	{
		key: 'rka',
		name: 'RKA',
		title: 'Rencana Kerja dan Anggaran',
		kode: 'RKA',
		header: 'Ringkasan Anggaran Pendapatan dan Belanja',
		header_pendapatan: 'Rincian Anggaran Pendapatan',
		header_rekap_bl: 'Rincian Anggaran Belanja Berdasarkan Program dan Kegiatan'
	},
	{
		key: 'rkpa',
		name: 'RKA Perubahan',
		title: 'Rencana Kerja dan Anggaran Perubahan',
		kode: 'RKAP',
		header: 'Ringkasan Dokumen Perubahan Pelaksanaan Anggaran Pendapatan dan Belanja Daerah',
		header_pendapatan: 'Rincian Anggaran Pendapatan',
		header_rekap_bl: 'Rincian Anggaran Belanja Berdasarkan Program dan Kegiatan'
	},
	{
		key: 'rdpa',
		name: 'RDPA',
		title: 'Rancangan Dokumen Pelaksanaan Anggaran',
		kode: 'RDPA',
		header: 'Ringkasan Dokumen Pelaksanaan Anggaran Pendapatan dan Belanja Daerah',
		header_pendapatan:
			'Ringkasan Dokumen Pelaksanaan Pergeseran Anggaran Pendapatan dan Belanja Daerah',
		header_rekap_bl:
			'Rekapitulasi Dokumen Pelaksanaan Belanja Berdasarkan Program, Kegiatan, dan Sub Kegiatan'
	},
	{
		key: 'dpa',
		name: 'DPA',
		title: 'Dokumen Pelaksanaan Anggaran',
		kode: 'DPA',
		header: 'Ringkasan Dokumen Pelaksanaan Anggaran Pendapatan dan Belanja Daerah',
		header_pendapatan:
			'Ringkasan Dokumen Pelaksanaan Pergeseran Anggaran Pendapatan dan Belanja Daerah',
		header_rekap_bl:
			'Rekapitulasi Dokumen Pelaksanaan Belanja Berdasarkan Program, Kegiatan, dan Sub Kegiatan'
	},
	{
		key: 'rdppa',
		name: 'RDPPA',
		title: 'Rancangan Dokumen Pelaksanaan Perubahan Anggaran',
		kode: 'RDPPA',
		header: 'Ringkasan Dokumen Pelaksanaan Perubahan Anggaran Pendapatan dan Belanja Daerah',
		header_pendapatan:
			'Ringkasan Dokumen Pelaksanaan Pergeseran Anggaran Pendapatan dan Belanja Daerah',
		header_rekap_bl:
			'Rekapitulasi Dokumen Pelaksanaan Belanja Berdasarkan Program, Kegiatan, dan Sub Kegiatan'
	},
	{
		key: 'dppa',
		name: 'DPPA',
		title: 'Dokumen Pelaksanaan Perubahan Anggaran',
		kode: 'DPPA',
		header: 'Ringkasan Dokumen Pelaksanaan Perubahan Anggaran Pendapatan dan Belanja Daerah',
		header_pendapatan:
			'Ringkasan Dokumen Pelaksanaan Pergeseran Anggaran Pendapatan dan Belanja Daerah',
		header_rekap_bl:
			'Rekapitulasi Dokumen Pelaksanaan Belanja Berdasarkan Program, Kegiatan, dan Sub Kegiatan'
	},
	{
		key: 'rak',
		name: 'RAK',
		title: 'RENCANA ANGGARAN KAS',
		kode: 'RAK',
		header: 'RENCANA ANGGARAN KAS',
		header_pendapatan: 'BELANJA',
		header_rekap_bl: 'BELANJA',
		no_select: true
	}
];

export const laporanRkaOptions = LAPORAN_RKA_OPTIONS;

export type LaporanRkaOptions = (typeof LAPORAN_RKA_OPTIONS)[number];

export const getLaporanRkaOption = (key = 'rka'): LaporanRkaOptions => {
	const found = LAPORAN_RKA_OPTIONS.find((opt) => opt.key === key);
	return found || LAPORAN_RKA_OPTIONS[0];
};
