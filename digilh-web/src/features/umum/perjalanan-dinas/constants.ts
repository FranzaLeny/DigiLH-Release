import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import { formatPlainDate } from '@/shared/utils/date';

export const TITLE = 'Perjalanan Dinas';
export const PATHNAME: Route = '/umum/surat/perjalanan-dinas';
export const REGISTERED_PATHNAME: Route = '/umum/surat/register-pd';
export const REKAP_PATHNAME: Route = '/umum/surat/rekap-perjalanan-dinas';
export const TITLE_REKAP = 'Rekapitulasi PD';
export const API_PATH = '/umum/surat/perjalanan-dinas';

export const ACCESS = 'perjalanan_dinas';

export const QUERY_KEYS = {
	all: ['perjalanan-dinas'] as const,
	list: () => [...QUERY_KEYS.all, 'listPerjalananDinas'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detailPerjalananDinas', id] as const,
	hasil: (id: string) => [...QUERY_KEYS.all, 'hasilPerjalananDinas', id] as const,
	laporan: (id: string) => [...QUERY_KEYS.all, 'laporanPerjalananDinas', id] as const,
	laporanPelaksana: () => [...QUERY_KEYS.all, 'laporanPelaksana'] as const,
	rekap: () => [...QUERY_KEYS.all, 'rekapPerjalananDinas'] as const,
	registered: () => [...QUERY_KEYS.all, 'registeredPerjalananDinas'] as const
};

export const ACTIONS = [
	'create',
	'copy',
	'edit',
	'delete',
	'view',
	'register',
	'unregister',
	'laporan',
	'pending',
	'cancel',
	'reject'
] as const;
export type PerjalananDinasAction = (typeof ACTIONS)[number];

export const TITLES: Record<PerjalananDinasAction | 'list' | 'confirm', string> = {
	list: `Data ${TITLE}`,
	create: `Tambah ${TITLE}`,
	copy: `Salin ${TITLE}`,
	edit: `Ubah ${TITLE}`,
	view: `Cetak/Lihat ${TITLE}`,
	delete: `Hapus ${TITLE}`,
	register: `Ambil Nomor`,
	unregister: `Batal Ambil Nomor`,
	laporan: `Laporan ${TITLE}`,
	pending: `Ajukan Nomor`,
	cancel: `Batalkan Pengajuan`,
	reject: `Tolak Pengajuan`,
	confirm: `Konfirmasi ${TITLE}`
};

export const STATUS_PERJALANAN_DINAS = [
	STATUS.DRAFT,
	STATUS.REJECTED,
	STATUS.PENDING,
	STATUS.REGISTERED
];

export const normalizePerjalananDinasStatus = (status?: number | null): number =>
	status !== null &&
	status !== undefined &&
	(STATUS_PERJALANAN_DINAS as readonly number[]).includes(status)
		? status
		: STATUS.DRAFT;

export const ACTIONS_PERMISSION: Record<PerjalananDinasAction, Statement<'perjalanan_dinas'>> = {
	create: 'create',
	copy: 'create',
	edit: 'update',
	delete: 'delete',
	view: 'get',
	register: 'register',
	unregister: 'register',
	laporan: 'get',
	pending: 'create',
	cancel: 'create',
	reject: 'register'
};

export const DISABLED_ACTIONS: Partial<Record<number, readonly PerjalananDinasAction[]>> = {
	[STATUS.REGISTERED]: ['edit', 'delete', 'pending', 'cancel', 'reject'],
	[STATUS.DRAFT]: ['unregister', 'cancel', 'reject'],
	[STATUS.REJECTED]: ['unregister', 'cancel', 'reject'],
	[STATUS.PENDING]: ['edit', 'delete', 'pending', 'unregister']
};

export const SUFFIX_P3K = ' (P3K)';

export const LIST_TINGKAT_PD = [
	'Non Eselon',
	'Non Eselon Gol. I',
	'Non Eselon Gol. II',
	'Non Eselon Gol. III',
	'Non Eselon Gol. IV',
	'Eselon IV',
	'Eselon III',
	'Eselon II',
	'Eselon I'
];

export const LIST_ALAT_ANGKUT = ['Angkutan Darat', 'Angkutan Laut', 'Angkutan Udara'] as const;

export const INITIAL_DEFAULT_VALUES = {
	alatAngkut: LIST_ALAT_ANGKUT[0],
	tingkatPd: LIST_TINGKAT_PD[0],
	dasar: [
		{ dasar: `Surat dari _ tanggal _ nomor _ perihal _` },
		{ dasar: `Nota dinas dari _ nomor:_ tanggal _` },
		{ dasar: `Disposisi Kepala Dinas Lingkungan Hidup Kabupaten Lembata tanggal _` },
		{
			dasar: `DPA/DPPA Dinas Lingkungan Hidup Kabupaten Lembata tahun anggaran ${new Date().getFullYear()}`
		}
	],
	tujuan: [
		{ tujuan: 'Melaksanakan _ selama _ hari pada tanggal _ s/d tanggal _ di _' },
		{ tujuan: 'Melaksanakan tugas dengan penuh rasa tanggungjawab' },
		{
			tujuan:
				'Melaporkan hasil pelaksanaan tugas kepada Kepala Dinas Lingkungan Hidup Kabupaten Lembata'
		}
	],
	tempatBerangkat: 'Lewoleba',
	jumlahHari: 1,
	tempatTtd: 'Lewoleba',
	spdTempatTtd: 'Lewoleba',
	tahun: new Date().getFullYear(),
	tanggal: formatPlainDate(new Date()),
	tanggalBerangkat: formatPlainDate(new Date()),
	tanggalPulang: formatPlainDate(new Date()),
	spdTanggal: formatPlainDate(new Date()),
	spdStatus: STATUS.DRAFT,
	isLanjutan: 0,
	withSpd: 1,
	penomoranId: '',
	noTemplate: null,
	spdKopSuratId: null,
	spdPenomoranId: null,
	spdKlasifikasiId: null,
	akunId: null,
	subBlId: null,
	kodeRekening: null,
	spdPegawaiTtdId: null,
	maksudPdLanjutan: null,
	spdNoTemplate: null,
	spdNamaTtd: null,
	spdJabatanTtd: null,
	spdPangkatTtd: null,
	spdNipTtd: null,
	kopSuratId: null,
	pegawaiTtdId: null,
	pangkatTtd: null,
	nipTtd: null
};
