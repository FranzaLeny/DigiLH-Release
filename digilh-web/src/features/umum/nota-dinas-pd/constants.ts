import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';
import { formatPlainDate } from '@/shared/utils/date';
import { DEFAULT_PERNYATAAN_DANA } from './utils/format-pembebanan';

export const ACCESS = 'nota_dinas_pd';

export const ACTIONS = [
	'list',
	'view',
	'create',
	'edit',
	'delete',
	'register-number',
	'revoke-register-number',
	'cetak'
] as const;

export type NotaDinasPdAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<typeof ACCESS>;

export const ACTIONS_PERMISSION: Record<NotaDinasPdAction, AccessPermission> = {
	list: 'list',
	view: 'get',
	create: 'create',
	edit: 'update',
	delete: 'delete',
	'register-number': 'register',
	'revoke-register-number': 'register',
	cetak: 'get'
};

export const STATUS_NOTA_DINAS_PD = [STATUS.DRAFT, STATUS.REGISTERED];

export const DISABLED_ACTIONS: Partial<Record<number, readonly NotaDinasPdAction[]>> = {
	[STATUS.DRAFT]: ['revoke-register-number'],
	[STATUS.REGISTERED]: ['register-number', 'edit', 'delete']
};

export const TITLES: Record<NotaDinasPdAction | 'confirm', string> = {
	list: 'Nota Dinas Perjalanan Dinas',
	view: 'Detail Nota Dinas Perjalanan Dinas',
	create: 'Buat Nota Dinas Perjalanan Dinas',
	edit: 'Ubah Draft Nota Dinas Perjalanan Dinas',
	delete: 'Hapus Draft Nota Dinas Perjalanan Dinas',
	'register-number': 'Registrasi Nomor Nota Dinas',
	'revoke-register-number': 'Batalkan Nomor Nota Dinas',
	cetak: 'Unduh Nota Dinas Word',
	confirm: 'Konfirmasi Nota Dinas Perjalanan Dinas'
};

export const PATHNAME: Route = '/umum/surat/nota-dinas-pd' as Route;

export const API_PATH = '/umum/surat/nota-dinas-pd';

export const QUERY_KEYS = {
	all: ['nota-dinas-pd'] as const,
	list: () => [...QUERY_KEYS.all, 'listNotaDinasPd'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detailNotaDinasPd', id] as const,
	opsiPenomoran: (skpdId: string, tahun: number) =>
		[...QUERY_KEYS.all, 'opsiPenomoran', skpdId, tahun] as const
} as const;

export const INITIAL_DEFAULT_VALUES = {
	tujuanSurat: [{ value: 'Kepala Dinas Lingkungan Hidup' }],
	tembusan: [] as string[],
	dasar: [{ value: `DPA/DPPA Dinas Lingkungan Hidup tahun anggaran ${new Date().getFullYear()}` }],
	hasilDiharapkan: [{ value: 'Terlaksananya tugas perjalanan dinas sesuai maksud dan tujuan.' }],
	pernyataanDana: DEFAULT_PERNYATAAN_DANA,
	tempatTtd: 'Lewoleba',
	jumlahHari: 1,
	tahun: new Date().getFullYear(),
	tanggal: null as string | null,
	tanggalBerangkat: formatPlainDate(new Date()),
	tanggalPulang: formatPlainDate(new Date())
};
