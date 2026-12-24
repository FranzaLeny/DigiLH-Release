import { sql } from 'drizzle-orm';
import {
	date,
	foreignKey,
	index,
	integer,
	pgTable,
	smallint,
	text,
	timestamp,
	unique,
	uniqueIndex,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { kopSurat } from '@modules/umum/kop-surat/kop-surat.schema';
import { notaDinasPd } from '@modules/umum/nota-dinas-pd/nota-dinas-pd.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { jenisPegawaiEnum, pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

const now = () => new Date();

export const perjalananDinas = pgTable(
	'dt_umum_surat_perjalanan_dinas',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		isLanjutan: smallint('is_lanjutan').default(0).notNull(),
		withSpd: smallint('with_spd').default(0).notNull(),

		tingkatPd: varchar('tingkat_pd', { length: 63 }),

		maksudPd: varchar('maksud_pd', { length: 511 }).notNull(),
		maksudPdLanjutan: varchar('maksud_pd_lanjutan', { length: 511 }),

		tahun: integer('tahun').notNull(),
		tanggalBerangkat: date('tanggal_berangkat').notNull(),
		tanggalPulang: date('tanggal_pulang').notNull(),
		jumlahHari: integer('jumlah_hari').notNull(),
		alatAngkut: varchar('alat_angkut', { length: 63 }).notNull(),

		tempatBerangkat: varchar('tempat_berangkat', { length: 255 }).notNull(),
		tempatTujuan: varchar('tempat_tujuan', { length: 255 }).notNull(),

		kopSuratId: uuid('kop_surat_id'),
		tanggal: date('tanggal_spt').notNull(),
		namaTtd: varchar('nama_ttd', { length: 127 }).notNull(),
		jabatanTtd: varchar('jabatan_ttd', { length: 255 }),
		pangkatTtd: varchar('pangkat_ttd', { length: 127 }),
		nipTtd: varchar('nip_ttd', { length: 31 }),
		tempatTtd: varchar('tempat_ttd', { length: 127 }).notNull(),
		pegawaiTtdId: uuid('pegawai_ttd_id'),

		klasifikasiId: uuid('klasifikasi_id').notNull(),
		noTemplate: varchar('no_template', { length: 127 }),
		noUrut: integer('no_urut').notNull().default(0),
		penomoranId: uuid('penomoran_id').notNull(),
		status: smallint('status').notNull().default(STATUS.DRAFT),

		spdKopSuratId: uuid('spd_kop_surat_id'),
		spdTanggal: date('spd_tanggal'),
		spdNamaTtd: varchar('spd_nama_ttd', { length: 127 }),
		spdJabatanTtd: varchar('spd_jabatan_ttd', { length: 255 }),
		spdPangkatTtd: varchar('spd_pangkat_ttd', { length: 127 }),
		spdNipTtd: varchar('spd_nip_ttd', { length: 31 }),
		spdTempatTtd: varchar('spd_tempat_ttd', { length: 127 }),
		spdPegawaiTtdId: uuid('spd_pegawai_ttd_id'),

		kodeRekening: varchar('kode_rekening', { length: 63 }),
		subBlId: uuid('sub_bl_id'),
		skpdId: uuid('skpd_id').notNull(),
		akunId: uuid('akun_id'),

		spdKlasifikasiId: uuid('spd_klasifikasi_id'),
		spdNoTemplate: varchar('spd_no_template', { length: 127 }),
		spdNoUrut: integer('spd_no_urut').default(0),
		spdPenomoranId: uuid('spd_penomoran_id'),
		spdStatus: smallint('spd_status').default(STATUS.DRAFT),
		notaDinasPdId: uuid('nota_dinas_pd_id'),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		uniqueIndex('uq_umum_pd_nota_dinas_pd_id').on(table.notaDinasPdId),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_nota_dinas_pd_id',
			columns: [table.notaDinasPdId],
			foreignColumns: [notaDinasPd.id]
		})
			.onDelete('set null')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_kop_surat_id',
			columns: [table.kopSuratId],
			foreignColumns: [kopSurat.id]
		})
			.onDelete('set null')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_pegawai_ttd_id',
			columns: [table.pegawaiTtdId],
			foreignColumns: [pegawai.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_klasifikasi_id',
			columns: [table.klasifikasiId],
			foreignColumns: [suratKlasifikasi.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_penomoran_id',
			columns: [table.penomoranId],
			foreignColumns: [penomoran.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_spd_kop_surat_id',
			columns: [table.spdKopSuratId],
			foreignColumns: [kopSurat.id]
		})
			.onDelete('set null')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_spd_pegawai_ttd_id',
			columns: [table.spdPegawaiTtdId],
			foreignColumns: [pegawai.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_spd_klasifikasi_id',
			columns: [table.spdKlasifikasiId],
			foreignColumns: [suratKlasifikasi.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_spd_penomoran_id',
			columns: [table.spdPenomoranId],
			foreignColumns: [penomoran.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_skpd_id',
			columns: [table.skpdId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		index('idx_umum_surat_perjalanan_dinas_search').using(
			'gin',
			sql`(coalesce(${table.maksudPd}, '') || ' ' || coalesce(${table.tempatTujuan}, '')) gin_trgm_ops`
		)
	]
);

export const perjalananDinasPelaksana = pgTable(
	'dt_umum_surat_perjalanan_dinas_pelaksana',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		nomorUrut: integer('nomor_urut').default(0).notNull(),
		eselon: integer('eselon').default(6).notNull(),
		nama: varchar('nama', { length: 127 }).notNull(),
		nip: varchar('nip', { length: 31 }),
		pangkatGol: varchar('pangkat_gol', { length: 63 }),
		jabatan: varchar('jabatan', { length: 255 }).notNull(),
		unitKerja: varchar('unit_kerja', { length: 255 }).notNull(),
		tanggalLahir: date('tanggal_lahir'),
		jenisPegawai: jenisPegawaiEnum('jenis_pegawai').notNull(),
		keterangan: varchar('keterangan', { length: 511 }),
		isPengikut: smallint('is_pengikut').default(0).notNull(),
		perjalananDinasId: uuid('perjalanan_dinas_id').notNull(),
		pegawaiId: uuid('pegawai_id')
	},
	(table) => [
		uniqueIndex('uq_umum_surat_perjalanan_dinas_pelaksana_pegawai')
			.on(table.perjalananDinasId, table.pegawaiId)
			.where(sql`${table.pegawaiId} IS NOT NULL`),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_pelaksana_pangkat_gol',
			columns: [table.pangkatGol],
			foreignColumns: [pangkatGolongan.kode]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_pelaksana_perjalanan_dinas_id',
			columns: [table.perjalananDinasId],
			foreignColumns: [perjalananDinas.id]
		})
			.onDelete('cascade')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_pelaksana_pegawai_id',
			columns: [table.pegawaiId],
			foreignColumns: [pegawai.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const perjalananDinasDasar = pgTable(
	'dt_umum_surat_perjalanan_dinas_dasar',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		perjalananDinasId: uuid('perjalanan_dinas_id').notNull(),
		dasar: varchar('dasar', { length: 511 }).notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_dasar_perjalanan_dinas_id',
			columns: [table.perjalananDinasId],
			foreignColumns: [perjalananDinas.id]
		})
			.onDelete('cascade')
			.onUpdate('no action')
	]
);

export const perjalananDinasTujuan = pgTable(
	'dt_umum_surat_perjalanan_dinas_tujuan',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		perjalananDinasId: uuid('perjalanan_dinas_id').notNull(),
		tujuan: varchar('tujuan', { length: 511 }).notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_tujuan_perjalanan_dinas_id',
			columns: [table.perjalananDinasId],
			foreignColumns: [perjalananDinas.id]
		})
			.onDelete('cascade')
			.onUpdate('no action')
	]
);

export const perjalananDinasLaporan = pgTable(
	'dt_umum_surat_perjalanan_dinas_laporan',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		perjalananDinasId: uuid('perjalanan_dinas_id').notNull(),
		umum: text('umum').array(),
		dasar: text('dasar').array(),
		maksudTujuan: text('maksud_tujuan').notNull(),
		kegiatan: text('kegiatan').notNull(),
		hasil: text('hasil').array().notNull(),
		kesimpulan: text('kesimpulan').notNull(),
		penutup: text('penutup').notNull(),
		tempatTtd: varchar('tempat_ttd', { length: 255 }).notNull(),
		tanggalLaporan: date('tanggal_laporan').notNull(),
		namaTtd: varchar('nama_ttd', { length: 255 }).notNull(),
		jabatanTtd: varchar('jabatan_ttd', { length: 255 }).notNull(),
		pangkatTtd: varchar('pangkat_ttd', { length: 255 }),
		nipTtd: varchar('nip_ttd', { length: 63 }),
		ttdLines: text('ttd_lines').array(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		createdBy: uuid('created_by'),
		updatedBy: uuid('updated_by')
	},
	(table) => [
		unique('uq_umum_spd_laporan_perjalanan_dinas_id').on(table.perjalananDinasId),
		foreignKey({
			name: 'fk_umum_surat_perjalanan_dinas_laporan_perjalanan_dinas_id',
			columns: [table.perjalananDinasId],
			foreignColumns: [perjalananDinas.id]
		})
			.onDelete('cascade')
			.onUpdate('no action')
	]
);
