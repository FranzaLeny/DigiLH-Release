import type { Statement } from '@/features/sistem/auth/auth-access';
import { STATUS } from '@/shared/constants/status';

export const ACTIONS_PENGATURAN = [
	'create',
	'editSettings',
	'detail',
	'delete',
	'list',
	'activateSettings',
	'deactivateSettings',
	'draftSettings'
] as const;
export const ACTIONS_LOG = [
	'editSettings',
	'verify',
	'detail',
	'delete',
	'list',
	'revokeVerification'
] as const;

export const ACTIONS_HARI_LIBUR = ['create', 'edit', 'delete', 'detail', 'list'] as const;

export const ACTIONS_ABSEN = [
	'create',
	'createOwned',
	'edit',
	'delete',
	'detail',
	'list',
	'listOwned',
	'approve',
	'reject',
	'revertToPending'
] as const;

export type PresensiPengaturanAction = (typeof ACTIONS_PENGATURAN)[number];
export type PresensiLogAction = (typeof ACTIONS_LOG)[number];
export type PresensiHariLiburAction = (typeof ACTIONS_HARI_LIBUR)[number];
export type PresensiAbsenAction = (typeof ACTIONS_ABSEN)[number];

export type AccessLogPermission = Statement<'presensi_log'>;
export type AccessPengaturanPermission = Statement<'presensi_pengaturan'>;
export type AccessHariLiburPermission = Statement<'presensi_hari_libur'>;
export type AccessAbsenPermission = Statement<'presensi_absen'>;

export const ACTIONS_PENGATURAN_PERMISSION: Record<
	PresensiPengaturanAction,
	AccessPengaturanPermission
> = {
	create: 'create',
	editSettings: 'update',
	detail: 'get',
	delete: 'delete',
	list: 'list',
	activateSettings: 'update',
	deactivateSettings: 'update',
	draftSettings: 'update'
};
export const ACTIONS_LOG_PERMISSION: Record<PresensiLogAction, AccessLogPermission> = {
	editSettings: 'update',
	verify: 'update',
	detail: 'getOwned',
	delete: 'delete',
	list: 'listOwned',
	revokeVerification: 'update'
};

export const ACTIONS_HARI_LIBUR_PERMISSION: Record<
	PresensiHariLiburAction,
	AccessHariLiburPermission
> = { create: 'create', edit: 'update', delete: 'delete', detail: 'get', list: 'list' };

export const ACTIONS_ABSEN_PERMISSION: Record<PresensiAbsenAction, AccessAbsenPermission> = {
	create: 'create',
	createOwned: 'createOwned',
	edit: 'update',
	delete: 'delete',
	detail: 'get',
	list: 'list',
	listOwned: 'listOwned',
	approve: 'update',
	reject: 'update',
	revertToPending: 'update'
};

export const ACCESS_LOG = 'presensi_log';
export const ACCESS_PENGATURAN = 'presensi_pengaturan';
export const ACCESS_HARI_LIBUR = 'presensi_hari_libur';
export const ACCESS_ABSEN = 'presensi_absen';

export const API_PRESIGNED_PATH = '/umum/presensi/presigned-url';
export const API_LOGS_PATH = '/umum/presensi/log';
export const API_SETTINGS_PATH = '/umum/presensi/pengaturan';
export const API_REPORT_PATH = '/umum/presensi/report';
export const API_HARI_LIBUR_PATH = '/umum/presensi/hari-libur';
export const API_ABSEN_PATH = '/umum/presensi/absen';
export const QUERY_KEYS = {
	all: ['presensi'] as const,
	logs: () => [...QUERY_KEYS.all, 'logs'] as const,
	logsDetail: (id: string) => [...QUERY_KEYS.all, 'logs-detail', id] as const,
	settingsList: () => [...QUERY_KEYS.all, 'settings-list'] as const,
	settingsDetail: (id: string) => [...QUERY_KEYS.all, 'settings-detail', id] as const,
	settingsSkpd: (skpdId: string) => [...QUERY_KEYS.all, 'settings-skpd', skpdId] as const,
	settingsPegawai: (id: string) => [...QUERY_KEYS.all, 'settings-pegawai', id] as const,
	reportHarian: () => [...QUERY_KEYS.all, 'report-harian'] as const,
	reportBulanan: () => [...QUERY_KEYS.all, 'report-bulanan'] as const,
	hariLiburList: () => [...QUERY_KEYS.all, 'hari-libur-list'] as const,
	hariLiburDetail: (id: string) => [...QUERY_KEYS.all, 'hari-libur-detail', id] as const,
	absenList: () => [...QUERY_KEYS.all, 'absen-list'] as const,
	absenDetail: (id: string) => [...QUERY_KEYS.all, 'absen-detail', id] as const
};

export const STATUS_LOG_PRESENSI = [STATUS.REJECTED, STATUS.PENDING, STATUS.APPROVED];
export const STATUS_PENGATURAN_PRESENSI = [STATUS.INACTIVE, STATUS.ACTIVE, STATUS.DRAFT];

export const TITLES = {
	logs: 'Monitoring Presensi Pegawai',
	settings: 'Pengaturan Presensi',
	createSettings: 'Buat Pengaturan Presensi',
	editSettings: 'Ubah Pengaturan Presensi',
	verify: 'Verifikasi Kehadiran',
	detail: 'Detail Presensi',
	delete: 'Hapus Log Presensi',
	revokeVerification: 'Batal Verifikasi Presensi',
	activateSettings: 'Aktifkan Pengaturan Presensi',
	deactivateSettings: 'Nonaktifkan Pengaturan Presensi',
	draftSettings: 'Kembalikan Pengaturan Presensi ke Draft',
	reportHarian: 'Laporan Harian Presensi',
	reportBulanan: 'Laporan Bulanan Presensi',
	pengaturanPegawai: 'Daftar Pegawai Presensi',
	deletePengaturan: 'Hapus Pengaturan Presensi',
	hariLibur: 'Pengaturan Hari Libur',
	createHariLibur: 'Tambah Hari Libur',
	editHariLibur: 'Ubah Hari Libur',
	deleteHariLibur: 'Hapus Hari Libur',
	absen: 'Pengajuan Ketidakhadiran (Absen/Cuti/Sakit)',
	createAbsen: 'Ajukan Absen Baru',
	editAbsen: 'Ubah Pengajuan Absen',
	deleteAbsen: 'Hapus/Batalkan Absen',
	confirmAbsen: 'Konfirmasi Absen',
	confirmLog: 'Konfirmasi Log Presensi',
	confirmPengaturan: 'Konfirmasi Pengaturan Presensi'
};

import type { Route } from 'next';
export const PATHNAME: Route = '/umum/presensi/pengaturan';

export const STATUS_ABSEN = [STATUS.PENDING, STATUS.APPROVED, STATUS.REJECTED];

export const DISABLED_PENGATURAN_ACTIONS: Partial<Record<number, PresensiPengaturanAction[]>> = {
	[STATUS.DRAFT]: ['draftSettings', 'deactivateSettings'],
	[STATUS.INACTIVE]: ['deactivateSettings', 'delete', 'editSettings'],
	[STATUS.ACTIVE]: ['activateSettings', 'delete', 'editSettings']
};

export const DISABLED_LOG_ACTIONS: Partial<Record<number, PresensiLogAction[]>> = {
	[STATUS.APPROVED]: ['verify'],
	[STATUS.REJECTED]: ['verify'],
	[STATUS.PENDING]: ['revokeVerification']
};

export const DISABLED_ABSEN_ACTIONS: Partial<Record<number, PresensiAbsenAction[]>> = {
	[STATUS.APPROVED]: ['approve'],
	[STATUS.REJECTED]: ['reject'],
	[STATUS.PENDING]: ['revertToPending']
};
