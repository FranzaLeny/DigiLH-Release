import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type {
	JenisRumusBakuMutu,
	KelompokParameter,
	LabBakuMutuCreateInput,
	LabMetodeParameterCreateInput,
	LabParameterCreateInput
} from './types';

export const API_PATH = '/layanan/lab/parameter';
export const PATHNAME: Route = '/layanan/lab/parameter';

export const STATUS_LAB_PARAMETER = [STATUS.ACTIVE, STATUS.INACTIVE];
export const STATUS_VALUES = STATUS_LAB_PARAMETER;

export const TITLES = {
	list: 'Master Parameter, Metode Analisis & Baku Mutu',
	create: 'Tambah Parameter Pengujian',
	edit: 'Ubah Parameter Pengujian',
	view: 'Detail Parameter Pengujian',
	delete: 'Hapus Parameter Pengujian',
	activate: 'Aktifkan Parameter Pengujian',
	deactivate: 'Nonaktifkan Parameter Pengujian',
	createMetode: 'Tambah Metode Analisis & Biaya',
	editMetode: 'Ubah Metode Analisis & Biaya',
	deleteMetode: 'Hapus Metode Analisis',
	activateMetode: 'Aktifkan Metode Analisis',
	deactivateMetode: 'Nonaktifkan Metode Analisis',
	metode: 'Metode Analisis & Biaya',
	bakuMutu: 'Standar Baku Mutu Lingkungan',
	createBakuMutu: 'Tambah Baku Mutu',
	editBakuMutu: 'Ubah Baku Mutu',
	viewBakuMutu: 'Detail Baku Mutu',
	deleteBakuMutu: 'Hapus Baku Mutu',
	activateBakuMutu: 'Aktifkan Baku Mutu',
	deactivateBakuMutu: 'Nonaktifkan Baku Mutu',
	confirm: 'Konfirmasi Parameter Pengujian',
	confirmMetode: 'Konfirmasi Metode Analisis',
	confirmBakuMutu: 'Konfirmasi Standar Baku Mutu'
} as const;

export const ACTIONS = [
	'edit',
	'delete',
	'view',
	'create',
	'list',
	'activate',
	'deactivate',
	'metode',
	'bakuMutu'
] as const;

export type LabParameterAction = (typeof ACTIONS)[number];

export const ACCESS = 'lab_parameter';
export type AccessPermission = Statement<'lab_parameter'>;

export const ACTIONS_PERMISSION: Record<LabParameterAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	metode: 'get',
	bakuMutu: 'get',
	view: 'get',
	create: 'create',
	list: 'list',
	activate: 'update',
	deactivate: 'update'
};

export const DISABLED_ACTIONS: Partial<Record<number, LabParameterAction[]>> = {
	[STATUS.ACTIVE]: ['activate'],
	[STATUS.INACTIVE]: ['deactivate']
};

export const QUERY_KEYS = {
	all: ['lab-parameter'] as const,
	list: () => [...QUERY_KEYS.all, 'list'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const
} as const;

export const KELOMPOK_PARAMETER_VALUES: [KelompokParameter, ...KelompokParameter[]] = [
	'AIR-FISIKA',
	'AIR-KIMIA',
	'AIR-MIKROBIOLOGI',
	'UDARA-AMBIEN',
	'UDARA-KEBISINGAN',
	'TANAH-FISIKA'
];
export const KELOMPOK_PARAMETER_LABELS: Record<KelompokParameter, string> = {
	'AIR-FISIKA': 'Fisika (Air)',
	'AIR-KIMIA': 'Kimia (Air)',
	'AIR-MIKROBIOLOGI': 'Mikrobiologi (Air)',
	'UDARA-AMBIEN': 'Udara Ambient (Udara)',
	'UDARA-KEBISINGAN': 'Udara Kebisingan (Udara)',
	'TANAH-FISIKA': 'Tanah Fisika (Tanah)'
};

export const KELOMPOK_PARAMETER_OPTIONS = Object.entries(KELOMPOK_PARAMETER_LABELS).map(
	([value, label]) => ({ value, label }) as { value: KelompokParameter; label: string }
);

export const JENIS_RUMUS_VALUES: [JenisRumusBakuMutu, ...JenisRumusBakuMutu[]] = [
	'linear',
	'range',
	'do',
	'none'
];

export const JENIS_RUMUS_OPTIONS: {
	label: string;
	value: JenisRumusBakuMutu;
	description: string;
}[] = [
	{
		label: 'Batas Maksimum',
		value: 'linear',
		description: 'Evaluasi rasio Ci/Lij terhadap nilai maksimum (BOD, COD, TSS, Logam, dll.)'
	},
	{
		label: 'Rentang (Min - Max)',
		value: 'range',
		description: 'Evaluasi rentang nilai minimum dan maksimum (contoh: pH 6.0 - 9.0 atau "-")'
	},
	{
		label: 'Oksigen Terlarut (DO)',
		value: 'do',
		description: 'Evaluasi saturasi DO terhadap batas minimum (Kepmen LH 115/2003)'
	},
	{
		label: 'Hanya Observasi',
		value: 'none',
		description: 'Tidak dihitung dalam indeks pencemaran Pij (contoh: Suhu Udara/Lingkungan)'
	}
];

export const JENIS_RUMUS_LABELS: Record<JenisRumusBakuMutu, string> = {
	linear: 'Linear (Maks)',
	range: 'Rentang (Min - Maks)',
	do: 'Oksigen Terlarut (DO)',
	none: 'Tanpa Rumus (Observasi)'
};

export const INITIAL_DEFAULT_VALUES: LabParameterCreateInput = {
	namaParameter: '',
	kelompok: 'AIR-FISIKA',
	satuan: 'mg/L',
	urutan: 0
};

export const INITIAL_DEFAULT_METODE_VALUES: LabMetodeParameterCreateInput = {
	namaMetode: '',
	biaya: '0',
	dasarHukumBiaya: null,
	instruksiKerjaDokumenId: null,
	keterangan: null
};

export const INITIAL_DEFAULT_BAKU_MUTU_VALUES: LabBakuMutuCreateInput = {
	nomorRegulasi: 'PP No. 22 Tahun 2021 Lampiran VI',
	jenisRumus: 'linear',
	bakuMutu: '',
	keterangan: ''
};

export const getInitialMetodeValues = (_parameterId?: string): LabMetodeParameterCreateInput => ({
	...INITIAL_DEFAULT_METODE_VALUES
});

export const getInitialBakuMutuValues = (): LabBakuMutuCreateInput => ({
	...INITIAL_DEFAULT_BAKU_MUTU_VALUES
});

// Backward compatibility aliases TIDAK PERLU
