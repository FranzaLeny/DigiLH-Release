import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import type { OutputCreateSchema } from './schema';

export const API_PATH = '/layanan/pengaduan';

export const QUERY_KEYS = {
	all: ['pengaduan'] as const,
	list: () => [...QUERY_KEYS.all, 'list'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const,
	qrCode: (key: string) => [...QUERY_KEYS.all, 'qr-code', key] as const
} as const;

export const ACCESS = 'pengaduan';

export const STATUS_PENGADUAN = [
	STATUS.DRAFT,
	STATUS.ACTIVE,
	STATUS.PUBLISHED,
	STATUS.ARCHIVED,
	STATUS.LOCKED,
	STATUS.DELETED,
	STATUS.ACCEPTED
];

export const ACTIONS = [
	'view',
	'edit',
	'delete',
	'publish',
	'archive',
	'restore',
	'create',
	'print'
] as const;

export type PengaduanAction = (typeof ACTIONS)[number];

export const TITLE = 'Pengaduan';

export const TITLES: Record<
	PengaduanAction | 'list' | 'confirm' | 'guestList' | 'guestForm',
	string
> = {
	list: `Daftar ${TITLE}`,
	create: `Buat ${TITLE}`,
	view: `Detail ${TITLE}`,
	edit: `Tindak Lanjut ${TITLE}`,
	delete: `Hapus ${TITLE}`,
	publish: `Publikasikan ${TITLE}`,
	archive: `Arsipkan ${TITLE}`,
	restore: `Kembalikan ${TITLE}`,
	print: `Cetak ${TITLE}`,
	confirm: `Konfirmasi ${TITLE}`,
	guestList: 'Layanan Pengaduan',
	guestForm: 'Pengaduan Lingkungan'
};

export const PATHNAME = '/layanan/pengaduan';
export const LAPOR_PATHNAME = '/lapor';

export const DISABLED_ACTIONS: Partial<Record<number, PengaduanAction[]>> = {
	[STATUS.DRAFT]: ['publish', 'archive', 'restore'],
	[STATUS.LOCKED]: ['edit', 'delete', 'publish', 'archive'],
	[STATUS.DELETED]: ['edit', 'delete', 'publish', 'archive'],
	[STATUS.PUBLISHED]: ['publish', 'archive', 'delete', 'edit'],
	[STATUS.ARCHIVED]: ['publish', 'archive', 'delete', 'edit'],
	[STATUS.ACCEPTED]: ['publish', 'archive', 'delete']
};

export type AccessPermission = Statement<'pengaduan'>;

export const ACTIONS_PERMISSION: Record<PengaduanAction, AccessPermission | null> = {
	archive: 'update',
	publish: 'update',
	delete: 'delete',
	edit: 'update',
	view: 'get',
	restore: 'update',
	create: null,
	print: null
};

export const LEMBATA_CENTER = { lat: -8.359590959530788, lng: 123.4591641843734 };

export const LEMBATA_BOUNDS = { minLat: -8.6, maxLat: -8.1, minLng: 123.2, maxLng: 123.95 };

export const INITIAL_DEFAULT_VALUES: OutputCreateSchema = {
	namaPelapor: '',
	emailPelapor: '',
	teleponPelapor: '',
	noWaPelapor: '',
	alamatPelapor: '',
	desaPelapor: '',
	kecamatanPelapor: '',
	kabupatenPelapor: 'Lembata',
	provinsiPelapor: 'Nusa Tenggara Timur',

	namaPenerima: null,
	jabatanPenerima: null,
	nipPenerima: null,

	waktuKejadian: '',
	tanggalKejadian: '',
	lokasi: '',
	latitude: '',
	longitude: '',
	buktiKejadian: null,

	sumberPencemaran: '',
	desaPencemaran: 'Lewoleba',
	kecamatanPencemaran: 'Nubatukan',
	kabupatenPencemaran: 'Lembata',
	provinsiPencemaran: 'Nusa Tenggara Timur',
	jenisKegiatan: 'Pembuangan Sampah',
	mediaLingkungan: 'Tanah',
	keteranganPengaduanSebelumnya: null,
	dampak: '',

	hubunganPelapor: 'Korban',
	alamatTerlapor: null,
	teleponTerlapor: null,
	harapanTindakan: '',
	isConfirmed: false,
	images: []
};

export const INITIAL_DEFAULT_VALUES_EXAMPLE = {
	namaPelapor: 'Contoh Nama Pelapor',
	emailPelapor: 'contoh@email.test',
	teleponPelapor: '+628123456789',
	noWaPelapor: '+628123456789',
	alamatPelapor: 'Contoh Alamat Pelapor',
	desaPelapor: 'Contoh Nama Desa Pelapor',
	kecamatanPelapor: 'Contoh Nama Kecamatan Pelapor',
	kabupatenPelapor: 'Contoh Nama Kabupaten Pelapor',
	provinsiPelapor: 'Contoh Nama Provinsi Pelapor',

	namaPenerima: null,
	jabatanPenerima: null,
	nipPenerima: null,

	waktuKejadian: '12:00',
	tanggalKejadian: '2026-01-01',
	lokasi: 'Jalan Trans, RT 01 RW 01',
	latitude: '',
	longitude: '',
	buktiKejadian: null,

	sumberPencemaran: 'Contoh  Sumber Pencemaran',
	desaPencemaran: 'Contoh Nama Desa Sumber Pencemaran',
	kecamatanPencemaran: 'Contoh Nama Kecamatan Sumber Pencemaran',
	kabupatenPencemaran: 'Contoh Nama Kabupaten Sumber Pencemaran',
	provinsiPencemaran: 'Contoh Nama Provinsi Sumber Pencemaran',
	jenisKegiatan: 'Contoh Jenis Kegiatan',
	mediaLingkungan: 'Contoh Media Lingkungan',
	keteranganPengaduanSebelumnya: null,
	dampak: 'Contoh Dampak',

	hubunganPelapor: 'Korban',
	alamatTerlapor: 'Alamat Terlapor',
	teleponTerlapor: '+628123456789',
	harapanTindakan: 'Contoh Harapan Tindakan',

	isConfirmed: false,
	images: []
};
