import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import { formatPlainDate } from '@/shared/utils/date';
import type { LabPengujianCreateInput, StatusMutuPij } from './types';

export const API_PATH = '/layanan/lab/pengujian';
export const PATHNAME: Route = '/layanan/lab/pengujian';

export const ACCESS = 'lab_pengujian' as const;
export type AccessPermission = Statement<typeof ACCESS>;

export const ACTIONS = [
	'list',
	'view',
	'create',
	'edit',
	'register-number',
	'revoke-register-number',
	'delete'
] as const;

export type LabPengujianAction = (typeof ACTIONS)[number];

export const ACTIONS_PERMISSION: Record<LabPengujianAction, AccessPermission> = {
	list: 'list',
	view: 'get',
	create: 'create',
	edit: 'update',
	'register-number': 'update',
	'revoke-register-number': 'update',
	delete: 'delete'
};

export const TITLE = 'Laporan Hasil Uji (LHU)';

export const TITLES: Record<LabPengujianAction | 'confirm', string> = {
	list: `Daftar ${TITLE}`,
	create: `Buat ${TITLE}`,
	view: `Detail & Cetak ${TITLE}`,
	edit: `Ubah ${TITLE}`,
	'register-number': `Ambil Nomor ${TITLE}`,
	'revoke-register-number': `Batalkan Nomor ${TITLE}`,
	delete: `Hapus ${TITLE}`,
	confirm: `Konfirmasi ${TITLE}`
};

export const DISABLED_ACTIONS: Partial<Record<number, LabPengujianAction[]>> = {
	[STATUS.DRAFT]: ['revoke-register-number'],
	[STATUS.REGISTERED]: ['register-number', 'edit', 'delete']
};

export const QUERY_KEYS = {
	all: ['lab-pengujian'] as const,
	list: () => [...QUERY_KEYS.all, 'list'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const,
	parameters: () => ['lab-parameter', 'list'] as const,
	titikPantau: () => ['lab-titik-pantau', 'list'] as const,
	permohonan: () => ['lab-permohonan', 'list'] as const
} as const;

export const STATUS_MUTU_PIJ: Record<StatusMutuPij, StatusMutuPij> = {
	MEMENUHI: 'MEMENUHI',
	CEMAR_RINGAN: 'CEMAR_RINGAN',
	CEMAR_SEDANG: 'CEMAR_SEDANG',
	CEMAR_BERAT: 'CEMAR_BERAT'
} as const;

export const STATUS_MUTU_CONFIG: Record<
	StatusMutuPij,
	{
		label: string;
		description: string;
		badgeClass: string;
		borderClass: string;
		textClass: string;
		pijRange: string;
	}
> = {
	MEMENUHI: {
		label: 'Memenuhi Baku Mutu',
		description: 'Kondisi air baik / memenuhi standar baku mutu lingkungan.',
		badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
		borderClass: 'border-emerald-500/30',
		textClass: 'text-emerald-700 dark:text-emerald-400',
		pijRange: 'Pij ≤ 1.0'
	},
	CEMAR_RINGAN: {
		label: 'Cemar Ringan',
		description: 'Kondisi air mengalami pencemaran tingkat rendah.',
		badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
		borderClass: 'border-amber-500/30',
		textClass: 'text-amber-700 dark:text-amber-400',
		pijRange: '1.0 < Pij ≤ 5.0'
	},
	CEMAR_SEDANG: {
		label: 'Cemar Sedang',
		description: 'Kondisi air mengalami pencemaran tingkat sedang, perlu perhatian.',
		badgeClass: 'bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300',
		borderClass: 'border-orange-500/30',
		textClass: 'text-orange-700 dark:text-orange-400',
		pijRange: '5.0 < Pij ≤ 10.0'
	},
	CEMAR_BERAT: {
		label: 'Cemar Berat',
		description: 'Kondisi air tercemar berat, memerlukan tindakan pengendalian segera.',
		badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300',
		borderClass: 'border-rose-500/30',
		textClass: 'text-rose-700 dark:text-rose-400',
		pijRange: 'Pij > 10.0'
	}
};

export const STATUS_MUTU_OPTIONS: { label: string; value: StatusMutuPij }[] = [
	{ label: 'Memenuhi Baku Mutu (Pij ≤ 1.0)', value: 'MEMENUHI' },
	{ label: 'Cemar Ringan (1.0 < Pij ≤ 5.0)', value: 'CEMAR_RINGAN' },
	{ label: 'Cemar Sedang (5.0 < Pij ≤ 10.0)', value: 'CEMAR_SEDANG' },
	{ label: 'Cemar Berat (Pij > 10.0)', value: 'CEMAR_BERAT' }
];

export const KONDISI_CUACA_OPTIONS: { label: string; value: string }[] = [
	{ label: 'Cerah', value: 'Cerah' },
	{ label: 'Cerah Berawan', value: 'Cerah Berawan' },
	{ label: 'Berawan', value: 'Berawan' },
	{ label: 'Hujan Ringan', value: 'Hujan Ringan' },
	{ label: 'Hujan Sedang', value: 'Hujan Sedang' },
	{ label: 'Hujan Lebat', value: 'Hujan Lebat' }
];

export const INITIAL_DEFAULT_VALUES: LabPengujianCreateInput = {
	penomoranId: '',
	klasifikasiId: null,
	nomorTemplate: null,
	permohonanId: null,
	titikPantauId: undefined,
	kopSuratId: '',
	namaLokasi: '',
	alamatLokasi: '',
	latitude: null,
	longitude: null,
	tanggal: formatPlainDate(new Date()),
	tanggalSampling: formatPlainDate(new Date()),
	jenisContoh: '',
	kondisiContoh: 'dikemas dalam Wadah Plastik',
	metodeSampling: 'Sesaat (Grab Sampel)',
	persyaratanKesesuaian: null,
	metodePengujian: null,
	tempatTtd: 'Lewoleba',
	suhuUdara: '28.0',
	kondisiCuaca: 'Cerah',
	penandatangan1Id: '',
	penandatangan2Id: '',
	penandatangan1Nama: '',
	penandatangan1Nip: '',
	penandatangan1Jabatan: 'Kepala UPTD Laboratorium Lingkungan',
	penandatangan1Pangkat: '',
	penandatangan2Nama: '',
	penandatangan2Nip: '',
	penandatangan2Jabatan: 'Kepala Dinas Lingkungan Hidup',
	penandatangan2Pangkat: '',
	catatanLapangan: '',
	kesimpulan:
		'Berdasarkan hasil pengujian laboratorium dan evaluasi Indeks Pencemaran (Kepmen LH No. 115 Tahun 2003), kualitas air memenuhi standar baku mutu lingkungan.',
	detail: []
};

export const STATUS_PENGUJIAN = [STATUS.DRAFT, STATUS.REGISTERED];
