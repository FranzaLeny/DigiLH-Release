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
	uniqueIndex,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { kopSurat } from '@modules/umum/kop-surat/kop-surat.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { jenisPegawaiEnum, pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import { suratKeluar } from '@modules/umum/surat-keluar/surat-keluar.schema';

const now = () => new Date();

export const notaDinasPd = pgTable(
	'dt_umum_nota_dinas_pd',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		suratKeluarId: uuid('surat_keluar_id'),
		perjalananDinasId: uuid('perjalanan_dinas_id'),
		skpdId: uuid('skpd_id').notNull(),
		penomoranId: uuid('penomoran_id').notNull(),
		klasifikasiId: uuid('klasifikasi_id').notNull(),
		kopSuratId: uuid('kop_surat_id'),

		namaSkpd: varchar('nama_skpd', { length: 255 }).notNull(),
		tahun: integer('tahun').notNull(),
		tanggal: date('tanggal'),
		noTemplate: varchar('no_template', { length: 127 }),
		noUrut: integer('no_urut').notNull().default(0),
		tujuanSurat: varchar('tujuan_surat', { length: 511 }).array().notNull(),
		tembusan: varchar('tembusan', { length: 511 }).array().notNull(),
		perihal: varchar('perihal', { length: 511 }).notNull(),
		isiRingkas: varchar('isi_ringkas', { length: 511 }).notNull(),
		keterangan: varchar('keterangan', { length: 255 }),
		status: smallint('status').notNull().default(STATUS.DRAFT),

		dasar: text('dasar').array().notNull(),
		kodeKegiatan: varchar('kode_kegiatan', { length: 63 }),
		namaKegiatan: varchar('nama_kegiatan', { length: 511 }),
		kodeSubGiat: varchar('kode_sub_giat', { length: 63 }),
		namaSubGiat: varchar('nama_sub_giat', { length: 511 }),
		latarBelakangKinerja: text('latar_belakang_kinerja').notNull(),
		latarBelakangMasalah: text('latar_belakang_masalah').notNull(),
		hasilDiharapkan: text('hasil_diharapkan').array().notNull(),
		pernyataanDana: text('pernyataan_dana').notNull(),

		tanggalBerangkat: date('tanggal_berangkat').notNull(),
		tanggalPulang: date('tanggal_pulang').notNull(),
		jumlahHari: integer('jumlah_hari').notNull(),
		tempatTujuan: varchar('tempat_tujuan', { length: 255 }).notNull(),
		maksudPd: text('maksud_pd').notNull(),

		subBlId: uuid('sub_bl_id'),
		akunId: uuid('akun_id'),
		pembebananKegiatan: varchar('pembebanan_kegiatan', { length: 511 }),
		sumberDana: varchar('sumber_dana', { length: 255 }),
		kodeRekening: varchar('kode_rekening', { length: 63 }),

		tempatTtd: varchar('tempat_ttd', { length: 127 }).notNull(),
		pegawaiTtdId: uuid('pegawai_ttd_id'),
		namaTtd: varchar('nama_ttd', { length: 127 }).notNull(),
		jabatanTtd: varchar('jabatan_ttd', { length: 255 }),
		pangkatTtd: varchar('pangkat_ttd', { length: 127 }),
		nipTtd: varchar('nip_ttd', { length: 31 }),

		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull()
	},
	(table) => [
		uniqueIndex('uq_umum_nota_dinas_pd_surat_keluar_id').on(table.suratKeluarId),
		uniqueIndex('uq_umum_nota_dinas_pd_perjalanan_dinas_id').on(table.perjalananDinasId),
		index('idx_umum_nota_dinas_pd_search').using(
			'gin',
			sql`(coalesce(${table.perihal}, '') || ' ' || coalesce(${table.namaKegiatan}, '') || ' ' || coalesce(${table.namaSubGiat}, '') || ' ' || coalesce(${table.namaSkpd}, '') || ' ' || coalesce(${table.noTemplate}, '') || ' ' || coalesce(${table.tempatTujuan}, '') || ' ' || coalesce(${table.maksudPd}, '')) gin_trgm_ops`
		),
		index('idx_umum_nota_dinas_pd_skpd_tahun_status').on(table.skpdId, table.tahun, table.status),
		index('idx_umum_nota_dinas_pd_penomoran_id').on(table.penomoranId),
		foreignKey({
			name: 'fk_umum_nota_dinas_pd_surat_keluar_id',
			columns: [table.suratKeluarId],
			foreignColumns: [suratKeluar.id]
		})
			.onDelete('restrict')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_nota_dinas_pd_skpd_id',
			columns: [table.skpdId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_nota_dinas_pd_penomoran_id',
			columns: [table.penomoranId],
			foreignColumns: [penomoran.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_nota_dinas_pd_klasifikasi_id',
			columns: [table.klasifikasiId],
			foreignColumns: [suratKlasifikasi.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_nota_dinas_pd_kop_surat_id',
			columns: [table.kopSuratId],
			foreignColumns: [kopSurat.id]
		})
			.onDelete('set null')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_nota_dinas_pd_pegawai_ttd_id',
			columns: [table.pegawaiTtdId],
			foreignColumns: [pegawai.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_nota_dinas_pd_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_nota_dinas_pd_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const notaDinasPdPelaksana = pgTable(
	'dt_umum_nota_dinas_pd_pelaksana',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		notaDinasPdId: uuid('nota_dinas_pd_id').notNull(),
		nomorUrut: integer('nomor_urut').notNull().default(1),
		eselon: integer('eselon').notNull().default(6),
		pegawaiId: uuid('pegawai_id'),
		nama: varchar('nama', { length: 127 }).notNull(),
		nip: varchar('nip', { length: 31 }),
		pangkatGol: varchar('pangkat_gol', { length: 63 }),
		jabatan: varchar('jabatan', { length: 255 }).notNull(),
		unitKerja: varchar('unit_kerja', { length: 255 }).notNull(),
		tanggalLahir: date('tanggal_lahir'),
		jenisPegawai: jenisPegawaiEnum('jenis_pegawai').notNull(),
		keterangan: varchar('keterangan', { length: 511 }),
		isPengikut: smallint('is_pengikut').notNull().default(0)
	},
	(table) => [
		index('idx_umum_nota_dinas_pd_pelaksana_nota_id').on(table.notaDinasPdId),
		foreignKey({
			name: 'fk_umum_nota_dinas_pd_pelaksana_nota_id',
			columns: [table.notaDinasPdId],
			foreignColumns: [notaDinasPd.id]
		})
			.onDelete('cascade')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_nota_dinas_pd_pelaksana_pegawai_id',
			columns: [table.pegawaiId],
			foreignColumns: [pegawai.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_nota_dinas_pd_pelaksana_pangkat_gol',
			columns: [table.pangkatGol],
			foreignColumns: [pangkatGolongan.kode]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
