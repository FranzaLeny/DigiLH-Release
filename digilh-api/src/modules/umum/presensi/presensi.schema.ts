import { sql } from 'drizzle-orm';
import {
	date,
	foreignKey,
	index,
	integer,
	numeric,
	pgEnum,
	pgTable,
	primaryKey,
	smallint,
	text,
	time,
	timestamp,
	uniqueIndex,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';
import { jenisKelaminEnum, jenisPegawaiEnum, pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import { STATUS } from '@/core/constants/status';

import { pangkatGolongan } from '../pangkat-golongan/pangkat-golongan.schema';

const now = () => new Date();

export const presensiPengaturan = pgTable(
	'dt_umum_presensi_pengaturan',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		skpdId: uuid('skpd_id').notNull(),
		latitude: numeric('latitude', { precision: 10, scale: 8 }).notNull(),
		longitude: numeric('longitude', { precision: 11, scale: 8 }).notNull(),
		radius: integer('radius').notNull(),
		jamIstirahatMulai: time('jam_istirahat_mulai').notNull(),
		jamIstirahatSelesai: time('jam_istirahat_selesai').notNull(),
		jamMasuk: time('jam_masuk').notNull(),
		jamPulang: time('jam_pulang').notNull(),
		status: smallint('status').notNull().default(STATUS.DRAFT),
		tanggalMulai: date('tanggal_mulai').notNull(),
		tanggalBerakhir: date('tanggal_berakhir'),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		uniqueIndex('idx_presensi_pengaturan_skpd_active')
			.on(table.skpdId)
			.where(sql`${table.status} = ${sql.raw(String(STATUS.ACTIVE))}`),
		foreignKey({
			name: 'fk_presensi_pengaturan_skpd_id',
			columns: [table.skpdId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_presensi_pengaturan_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_presensi_pengaturan_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const presensiJadwalHarian = pgTable(
	'dt_umum_presensi_jadwal_harian',
	{
		pengaturanId: uuid('pengaturan_id').notNull(),
		hari: smallint('hari').notNull(),
		jamMasuk: time('jam_masuk').notNull(),
		jamPulang: time('jam_pulang').notNull(),
		jamIstirahatMulai: time('jam_istirahat_mulai'),
		jamIstirahatSelesai: time('jam_istirahat_selesai'),
		isLibur: smallint('is_libur').notNull().default(0)
	},
	(table) => [
		primaryKey({ columns: [table.pengaturanId, table.hari] }),
		foreignKey({
			name: 'fk_presensi_jadwal_harian_pengaturan_id',
			columns: [table.pengaturanId],
			foreignColumns: [presensiPengaturan.id]
		})
			.onDelete('cascade')
			.onUpdate('no action')
	]
);

export const presensiLog = pgTable(
	'dt_umum_presensi_log',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		pegawaiId: uuid('pegawai_id').notNull(),
		tanggal: date('tanggal').notNull(),
		tipe: varchar('tipe', { length: 255 }).notNull(),
		waktu: timestamp('waktu', { withTimezone: true }),
		latitude: numeric('latitude', { precision: 10, scale: 8 }),
		longitude: numeric('longitude', { precision: 11, scale: 8 }),
		fotoUrl: varchar('foto_url', { length: 255 }),
		status: smallint('status').notNull().default(STATUS.PENDING),
		verifikatorId: uuid('verifikator_id'),
		isLuarRadius: smallint('is_luar_radius').notNull(),
		waktuVerifikasi: timestamp('waktu_verifikasi', { withTimezone: true }),
		alasanPenolakan: text('alasan_penolakan'),
		keterangan: text('keterangan'),
		deviceId: varchar('device_id', { length: 127 }),
		syncAt: timestamp('sync_at', { withTimezone: true }),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		pengaturanId: uuid('pengaturan_id').notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull()
	},
	(table) => [
		uniqueIndex('idx_presensi_log_pegawai_tanggal_tipe').on(
			table.pegawaiId,
			table.tanggal,
			table.tipe
		),
		index('idx_presensi_log_tanggal_waktu_sync').on(
			table.tanggal.desc(),
			table.waktu.desc(),
			table.syncAt.desc()
		),
		index('idx_presensi_log_status_tanggal').on(table.status, table.tanggal.desc()),
		index('idx_presensi_log_pengaturan_tanggal').on(table.pengaturanId, table.tanggal.desc()),
		foreignKey({
			name: 'fk_presensi_log_pengaturan_id',
			columns: [table.pengaturanId],
			foreignColumns: [presensiPengaturan.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_presensi_log_pegawai_id',
			columns: [table.pegawaiId],
			foreignColumns: [pegawai.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_presensi_log_verifikator_id',
			columns: [table.verifikatorId],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const presensiPegawai = pgTable(
	'dt_umum_presensi_pegawai',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		pengaturanId: uuid('pengaturan_id').notNull(),
		pegawaiId: uuid('pegawai_id').notNull(),
		nomorUrut: smallint('nomor_urut').notNull(),
		jenisPegawai: jenisPegawaiEnum('jenis_pegawai').notNull(),
		jenisKelamin: jenisKelaminEnum('jenis_kelamin').notNull(),
		nama: varchar('nama', { length: 63 }).notNull(),
		nip: varchar('nip', { length: 31 }),
		jabatan: varchar('jabatan', { length: 127 }),
		kodePangkatGolongan: varchar('kode_pangkat_golongan', { length: 15 }),
		eselon: smallint('eselon'),
		status: smallint('status').notNull().default(STATUS.ACTIVE),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull()
	},
	(table) => [
		uniqueIndex('idx_presensi_pegawai_pengaturan_pegawai').on(table.pengaturanId, table.pegawaiId),

		foreignKey({
			name: 'fk_presensi_pegawai_pengaturan_id',
			columns: [table.pengaturanId],
			foreignColumns: [presensiPengaturan.id]
		})
			.onDelete('cascade')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_presensi_pegawai_pangkat_golongan_id',
			columns: [table.kodePangkatGolongan],
			foreignColumns: [pangkatGolongan.kode]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_presensi_pegawai_pegawai_id',
			columns: [table.pegawaiId],
			foreignColumns: [pegawai.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const presensiHariLibur = pgTable(
	'dt_umum_presensi_hari_libur',
	{
		id: uuid('id').notNull(),
		tanggal: date('tanggal').primaryKey(),
		nama: varchar('nama', { length: 127 }).notNull(),
		tipe: varchar('tipe', { length: 31 }).notNull(),
		keterangan: text('keterangan'),
		dokumenUrl: varchar('dokumen_url', { length: 511 }),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_presensi_hari_libur_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_presensi_hari_libur_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const tipePresensiAbsenEnum = pgEnum('tipe_presensi_absen_enum', ['cuti', 'sakit', 'tugas']);

export const presensiAbsen = pgTable(
	'dt_umum_presensi_absen',
	{
		id: uuid('id').notNull(),
		skpdId: uuid('skpd_id').notNull(),
		pegawaiId: uuid('pegawai_id').notNull(),
		tanggal: date('tanggal').notNull(),
		tipe: tipePresensiAbsenEnum('tipe').notNull(),
		keterangan: text('keterangan'),
		dokumenUrl: varchar('dokumen_url', { length: 511 }),
		status: smallint('status').notNull().default(STATUS.PENDING),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		primaryKey({ columns: [table.pegawaiId, table.tanggal] }),
		foreignKey({
			name: 'fk_presensi_absen_pegawai_id',
			columns: [table.pegawaiId],
			foreignColumns: [pegawai.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_presensi_absen_skpd_id',
			columns: [table.skpdId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_presensi_absen_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_presensi_absen_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
