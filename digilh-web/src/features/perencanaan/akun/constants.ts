import type { Route } from 'next';

import type { Statement } from '@/features/sistem/auth/auth-access';
import type { GetAkunPerencanaanParams } from './types';

export const API_PATH = '/perencanaan/akun';
export const PATHNAME: Route = '/perencanaan/akun';

export const TITLES = {
	list: 'Master Akun Perencanaan',
	create: 'Tambah Akun',
	edit: 'Ubah Akun',
	view: 'Detail Akun',
	delete: 'Hapus Akun',
	confirm: 'Konfirmasi Akun'
};

export const ACTIONS = ['edit', 'delete', 'view', 'create', 'list'] as const;

export type AkunAction = (typeof ACTIONS)[number];

export type AccessPermission = Statement<'prnc_akun'>;

export const ACTIONS_PERMISSION: Record<AkunAction, AccessPermission> = {
	delete: 'delete',
	edit: 'update',
	view: 'get',
	create: 'create',
	list: 'list'
};

export const ACCESS = 'prnc_akun';

export const QUERY_KEYS = {
	all: ['prnc-akun'] as const,
	list: (params?: GetAkunPerencanaanParams) => [...QUERY_KEYS.all, 'list', params] as const,
	detail: (id: string) => [...QUERY_KEYS.all, 'detail', id] as const
};

export const FLAG_FIELDS = [
	{ name: 'setInput', label: 'Bisa Diinput' },
	{ name: 'setKabKota', label: 'Untuk Kab/Kota' },
	{ name: 'setProv', label: 'Untuk Provinsi' },
	{ name: 'setPerjadin', label: 'Untuk Perjalanan Dinas' },
	{ name: 'isLocked', label: 'Terkunci' }
] as const;

export const JENIS_AKUN = [
	{ name: 'isBl', label: 'Belanja' },
	{ name: 'isPembiayaan', label: 'Pembiayaan' },
	{ name: 'isPendapatan', label: 'Pendapatan' }
] as const;

export const JENIS_AKUN_BELANJA = [
	{ name: 'isGajiAsn', label: 'Belanja Gaji dan Tunjangan ASN' },
	{ name: 'isBarjas', label: 'Belanja Barang Jasa dan Modal' },
	{ name: 'isBunga', label: 'Belanja Bunga' },
	{ name: 'isSubsidi', label: 'Belanja Subsidi' },
	{ name: 'isHibahBrg', label: 'Belanja Hibah (Barang / Jasa)' },
	{ name: 'isHibahUang', label: 'Belanja Hibah (Uang)' },
	{ name: 'isSosialBrg', label: 'Belanja Bantuan Sosial (Barang / Jasa)' },
	{ name: 'isSosialUang', label: 'Belanja Bantuan Sosial (Uang)' },
	{ name: 'isBagiHasil', label: 'Belanja Bagi Hasil' },
	{ name: 'isBankeuUmum', label: 'Bantuan Keuangan Umum' },
	{ name: 'isBankeuKhusus', label: 'Bantuan Keuangan Khusus' },
	{ name: 'isBtt', label: 'Belanja Tak Terduga' },
	{ name: 'isBos', label: 'Dana BOS (BOS Pusat)' },
	{ name: 'isModalTanah', label: 'Belanja Pembebasan Tanah / Lahan' },
	{ name: 'setLokus', label: 'Belanja Operasional (BLUD)' }
] as const;

export const INITIAL_DEFAULT_VALUES = {
	kodeAkun: '',
	namaAkun: '',
	level: 1,
	parentId: null,
	sipdDaerahId: null,
	sipdJnsDanaId: null,
	isBl: 0,
	isBarjas: 0,
	isGajiAsn: 0,
	isPendapatan: 0,
	isLocked: 0,
	isModalTanah: 0,
	isPembiayaan: 0,
	isBos: 0,
	isBagiHasil: 0,
	isBankeuKhusus: 0,
	isBankeuUmum: 0,
	isBtt: 0,
	isBunga: 0,
	isHibahBrg: 0,
	isHibahUang: 0,
	isSosialBrg: 0,
	isSosialUang: 0,
	isSubsidi: 0,
	isTkdn: 0,
	setInput: 1,
	setKabKota: 1,
	setProv: 0,
	setLokus: null,
	setPerjadin: 0,
	deskripsi: null,
	tahun: [new Date().getFullYear()]
};
