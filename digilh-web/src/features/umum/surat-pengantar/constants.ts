import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';

export const ACCESS = 'surat_pengantar';

export const ACTIONS = [
	'list',
	'view',
	'create',
	'edit',
	'delete',
	'register-number',
	'revoke-register-number',
	'terima',
	'cetak'
] as const;

export type SuratPengantarAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<typeof ACCESS>;

export const ACTIONS_PERMISSION: Record<SuratPengantarAction, AccessPermission> = {
	list: 'list',
	view: 'get',
	create: 'create',
	edit: 'update',
	delete: 'delete',
	'register-number': 'register',
	'revoke-register-number': 'register',
	terima: 'update',
	cetak: 'get'
};

export const STATUS_SURAT_PENGANTAR = [STATUS.DRAFT, STATUS.REGISTERED];

export const SIFAT_SURAT_OBJ = {
	B: 'Biasa',
	P: 'Penting',
	R: 'Rahasia',
	S: 'Segera',
	SS: 'Sangat Segera'
} as const;

export const SIFAT_SURAT: Array<{
	label: (typeof SIFAT_SURAT_OBJ)[keyof typeof SIFAT_SURAT_OBJ];
	value: keyof typeof SIFAT_SURAT_OBJ;
	code: keyof typeof SIFAT_SURAT_OBJ;
}> = [
	{ label: 'Biasa', value: 'B', code: 'B' },
	{ label: 'Penting', value: 'P', code: 'P' },
	{ label: 'Rahasia', value: 'R', code: 'R' },
	{ label: 'Segera', value: 'S', code: 'S' },
	{ label: 'Sangat Segera', value: 'SS', code: 'SS' }
];

export const DISABLED_ACTIONS: Partial<Record<number, SuratPengantarAction[]>> = {
	[STATUS.DRAFT]: ['revoke-register-number', 'terima'],
	[STATUS.REGISTERED]: ['register-number', 'edit', 'delete']
};

export const TITLES: Record<SuratPengantarAction | 'confirm', string> = {
	list: 'Surat Pengantar',
	view: 'Detail Surat Pengantar',
	create: 'Tambah Surat Pengantar',
	edit: 'Ubah Surat Pengantar',
	delete: 'Hapus Surat Pengantar',
	'register-number': 'Ambil Nomor Surat Pengantar',
	'revoke-register-number': 'Batalkan Nomor Surat Pengantar',
	terima: 'Catat Tanda Terima',
	cetak: 'Cetak Surat Pengantar',
	confirm: 'Konfirmasi Surat Pengantar'
};

export const PATHNAME: Route = '/umum/surat/pengantar';

export const API_PATH = '/umum/surat/pengantar';

export const QUERY_KEYS = {
	all: ['surat-pengantar'] as const,
	list: () => [...QUERY_KEYS.all, 'listSuratPengantar'] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detailSuratPengantar', id] as const
} as const;

export const INITIAL_DEFAULT_VALUES = {
	tanggal: new Date().toISOString().slice(0, 10),
	sifat: SIFAT_SURAT[0].value,
	penomoranId: '',
	kopSuratId: null,
	noTemplate: null,
	tujuan: [] as string[],
	tempatTujuan: 'Lewoleba',
	tembusan: [] as string[],
	perihal: null,
	isiRingkas: null,
	keterangan: null,
	pegawaiTtdId: null,
	namaTtd: null,
	jabatanTtd: null,
	pangkatTtd: null,
	nipTtd: null,
	tempatTtd: 'Lewoleba',
	items: [{ uraian: '', banyaknya: '1 (satu) berkas', keterangan: null }]
};
