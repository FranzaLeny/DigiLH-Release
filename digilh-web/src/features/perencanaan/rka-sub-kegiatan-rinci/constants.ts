import type { Statement } from '@/features/sistem/auth/auth-access';
import type {
	GetRkaSubGiatRinciKelParams,
	GetRkaSubGiatRinciKetParams,
	GetRkaSubGiatRinciListParams,
	JenisBl,
	ObjekBelanjaConfig
} from './types';

export const API_PATH_RINCI = '/perencanaan/rka/sub-kegiatan/rinci';
export const API_PATH_KELOMPOK = '/perencanaan/rka/sub-kegiatan/kelompok';
export const API_PATH_KETERANGAN = '/perencanaan/rka/sub-kegiatan/keterangan';

export const SUB_GIAT_PATHNAME = '/perencanaan/rka/sub-kegiatan';
export const getRincianBasePath = (rkaSubGiatId: string) =>
	`${SUB_GIAT_PATHNAME}/${rkaSubGiatId}/rincian`;

export const ACCESS = 'prnc_rka_sub_giat';

export const ACTIONS = ['list', 'view', 'create', 'edit', 'delete'] as const;
export type RkaSubGiatRinciAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'prnc_rka_sub_giat'>;

export const ACTIONS_PERMISSION: Record<RkaSubGiatRinciAction, AccessPermission> = {
	list: 'list',
	view: 'get',
	create: 'create',
	edit: 'update',
	delete: 'delete'
};

export const TITLES: Record<string, string> = {
	list: 'Rincian Belanja Sub Kegiatan',
	create: 'Tambah Rincian Belanja',
	view: 'Lihat Rincian Belanja',
	edit: 'Ubah Rincian Belanja',
	delete: 'Hapus Rincian Belanja',
	confirm: 'Konfirmasi Rincian Belanja'
};

export const QUERY_KEYS = {
	all: ['prnc-rka-sub-kegiatan-rinci'] as const,
	list: (rkaSubGiatId: string, params?: Omit<GetRkaSubGiatRinciListParams, 'rkaSubGiatId'>) =>
		[...QUERY_KEYS.all, 'list', rkaSubGiatId, params] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const,
	kelompokAll: ['prnc-rka-sub-kegiatan-rinci-kel'] as const,
	kelompok: (
		rkaSubGiatAktifId: string,
		params?: Omit<GetRkaSubGiatRinciKelParams, 'rkaSubGiatAktifId'>
	) => [...QUERY_KEYS.kelompokAll, rkaSubGiatAktifId, params] as const,
	keteranganAll: ['prnc-rka-sub-kegiatan-rinci-ket'] as const,
	keterangan: (
		rkaSubGiatAktifId: string,
		params?: Omit<GetRkaSubGiatRinciKetParams, 'rkaSubGiatAktifId'>
	) => [...QUERY_KEYS.keteranganAll, rkaSubGiatAktifId, params] as const
};

export const DEFAULT_PPN_RATE = 11;

export const TIPE_STANDAR_HARGA_OPTIONS = [
	{ value: 'SSH', label: 'SSH (Standar Satuan Harga)' },
	{ value: 'HSPK', label: 'HSPK (Harga Satuan Pokok Kegiatan)' },
	{ value: 'ASB', label: 'ASB (Analisis Standar Belanja)' },
	{ value: 'SBU', label: 'SBU (Standar Biaya Umum)' }
] as const;

export const JENIS_KELOMPOK_OPTIONS = [
	{ value: '0', label: 'Pengelompokan Belanja' },
	{ value: '1', label: 'Paket Pekerjaan' }
] as const;

export const OBJEK_BELANJA_LIST: readonly ObjekBelanjaConfig[] = [
	{
		value: 'BTL-GAJI',
		label: 'Belanja Gaji dan Tunjangan ASN',
		akunFilter: { isGajiAsn: 1 },
		requiresStandarHarga: false,
		hasPajak: false,
		hasLokus: false
	},
	{
		value: 'BARJAS-MODAL',
		label: 'Belanja Barang Jasa dan Modal',
		akunFilter: { isBarjas: 1 },
		requiresStandarHarga: true,
		hasPajak: true,
		hasLokus: false
	},
	{
		value: 'BUNGA',
		label: 'Belanja Bunga',
		akunFilter: { isBunga: 1 },
		requiresStandarHarga: false,
		hasPajak: false,
		hasLokus: true,
		lokusLabel: 'Penerima'
	},
	{
		value: 'SUBSIDI',
		label: 'Belanja Subsidi',
		akunFilter: { isSubsidi: 1 },
		requiresStandarHarga: false,
		hasPajak: false,
		hasLokus: true,
		lokusLabel: 'Penerima'
	},
	{
		value: 'HIBAH-BRG',
		label: 'Belanja Hibah (Barang / Jasa)',
		akunFilter: { isHibahBrg: 1 },
		requiresStandarHarga: true,
		hasPajak: true,
		hasLokus: true,
		lokusLabel: 'Penerima / Lokasi'
	},
	{
		value: 'HIBAH',
		label: 'Belanja Hibah (Uang)',
		akunFilter: { isHibahUang: 1 },
		requiresStandarHarga: false,
		hasPajak: false,
		hasLokus: true,
		lokusLabel: 'Penerima / Lokasi'
	},
	{
		value: 'BANSOS-BRG',
		label: 'Belanja Bantuan Sosial (Barang / Jasa)',
		akunFilter: { isSosialBrg: 1 },
		requiresStandarHarga: true,
		hasPajak: true,
		hasLokus: true,
		lokusLabel: 'Penerima'
	},
	{
		value: 'BANSOS',
		label: 'Belanja Bantuan Sosial (Uang)',
		akunFilter: { isSosialUang: 1 },
		requiresStandarHarga: false,
		hasPajak: false,
		hasLokus: true,
		lokusLabel: 'Penerima'
	},
	{
		value: 'BAGI-HASIL',
		label: 'Belanja Bagi Hasil',
		akunFilter: { isBagiHasil: 1 },
		requiresStandarHarga: false,
		hasPajak: false,
		hasLokus: true,
		lokusLabel: 'Lokasi'
	},
	{
		value: 'BANKEU',
		label: 'Belanja Bantuan Keuangan Umum',
		akunFilter: { isBankeuUmum: 1 },
		requiresStandarHarga: false,
		hasPajak: false,
		hasLokus: false
	},
	{
		value: 'BANKEU-KHUSUS',
		label: 'Belanja Bantuan Keuangan Khusus',
		akunFilter: { isBankeuKhusus: 1 },
		requiresStandarHarga: false,
		hasPajak: false,
		hasLokus: false
	},
	{
		value: 'BTT',
		label: 'Belanja Tidak Terduga (BTT)',
		akunFilter: { isBtt: 1 },
		requiresStandarHarga: false,
		hasPajak: false,
		hasLokus: false
	},
	{
		value: 'BOS',
		label: 'Dana BOS (BOS Pusat)',
		akunFilter: { isBos: 1 },
		requiresStandarHarga: false,
		hasPajak: false,
		hasLokus: true,
		lokusLabel: 'Penerima'
	},
	{
		value: 'BLUD',
		label: 'Belanja Operasional (BLUD)',
		akunFilter: { setLokus: 'blud' },
		requiresStandarHarga: false,
		hasPajak: false,
		hasLokus: false
	},
	{
		value: 'TANAH',
		label: 'Belanja Pembebasan Tanah / Lahan',
		akunFilter: { isModalTanah: 1 },
		requiresStandarHarga: false,
		hasPajak: false,
		hasLokus: false
	}
] as const;

export const OBJEK_BELANJA_MAP: Record<JenisBl, ObjekBelanjaConfig> = Object.fromEntries(
	OBJEK_BELANJA_LIST.map((item) => [item.value, item])
) as Record<JenisBl, ObjekBelanjaConfig>;

export const INITIAL_DEFAULT_VALUES = {
	jenisBl: '',
	akunId: '',
	kelompokId: '',
	keteranganId: '',
	rkaSubGiatDanaId: '',
	tipeStandarHarga: 'SSH',
	standarHargaId: null as string | null,
	hargaSatuan: 0,
	isPajak: false,
	pajak: 0,
	lokusAkunTeks: '',
	vol1: 1,
	sat1: '',
	vol2: 0,
	sat2: '',
	vol3: 0,
	sat3: '',
	vol4: 0,
	sat4: ''
};
