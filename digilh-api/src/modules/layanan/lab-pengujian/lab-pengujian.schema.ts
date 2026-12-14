import { sql } from 'drizzle-orm';
import {
	date,
	foreignKey,
	index,
	integer,
	numeric,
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
import {
	jenisRumusEnum,
	labBakuMutu,
	labMetodeParameter,
	labParameter
} from '@modules/layanan/lab-parameter/lab-parameter.schema';
import { labPermohonan } from '@modules/layanan/lab-permohonan/lab-permohonan.schema';
import { labTitikPantau } from '@modules/layanan/lab-titik-pantau/lab-titik-pantau.schema';
import { user } from '@modules/sistem/auth/auth.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { kopSurat } from '@modules/umum/kop-surat/kop-surat.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';

export const labPengujian = pgTable(
	'dt_layanan_lab_pengujian',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		penomoranId: uuid('penomoran_id').notNull(),
		klasifikasiId: uuid('klasifikasi_id'),
		nomorUrut: integer('nomor_urut'),
		nomorTemplate: varchar('nomor_template', { length: 127 }),
		tahun: integer('tahun').notNull(),
		permohonanId: uuid('permohonan_id'),
		titikPantauId: uuid('titik_pantau_id').notNull(),
		kopSuratId: uuid('kop_surat_id').notNull(),
		namaLokasi: varchar('nama_lokasi', { length: 127 }).notNull(),
		alamatLokasi: varchar('alamat_lokasi', { length: 255 }),
		latitude: numeric('latitude', { precision: 12, scale: 8 }),
		longitude: numeric('longitude', { precision: 12, scale: 8 }),
		tanggal: date('tanggal').notNull(),
		tanggalSampling: timestamp('tanggal_sampling', { withTimezone: true }).notNull(),
		jenisContoh: varchar('jenis_contoh', { length: 63 }).notNull().default('Air Tanah'),
		kondisiContoh: varchar('kondisi_contoh', { length: 127 })
			.default('dikemas dalam Wadah Plastik')
			.notNull(),
		metodeSampling: varchar('metode_sampling', { length: 127 })
			.default('Sesaat (Grab Sampel)')
			.notNull(),
		persyaratanKesesuaian: varchar('persyaratan_kesesuaian', { length: 127 }),
		metodePengujian: varchar('metode_pengujian', { length: 255 }),
		tempatTtd: varchar('tempat_ttd', { length: 63 }).default('Lewoleba').notNull(),
		suhuUdara: numeric('suhu_udara', { precision: 6, scale: 2 }),
		kondisiCuaca: varchar('kondisi_cuaca', { length: 63 }),
		skorPij: numeric('skor_pij', { precision: 10, scale: 4 }),
		penandatangan1Id: uuid('penandatangan1_id').notNull(),
		penandatangan2Id: uuid('penandatangan2_id').notNull(),
		penandatangan1Nama: varchar('penandatangan1_nama', { length: 127 }).notNull(),
		penandatangan1Nip: varchar('penandatangan1_nip', { length: 127 }).notNull(),
		penandatangan1Jabatan: varchar('penandatangan1_jabatan', { length: 127 }).notNull(),
		penandatangan1Pangkat: varchar('penandatangan1_pangkat', { length: 127 }).notNull(),
		penandatangan2Nama: varchar('penandatangan2_nama', { length: 127 }).notNull(),
		penandatangan2Nip: varchar('penandatangan2_nip', { length: 127 }).notNull(),
		penandatangan2Jabatan: varchar('penandatangan2_jabatan', { length: 127 }).notNull(),
		penandatangan2Pangkat: varchar('penandatangan2_pangkat', { length: 127 }).notNull(),
		catatanLapangan: text('catatan_lapangan'),
		kesimpulan: text('kesimpulan').notNull(),
		status: smallint('status').default(STATUS.DRAFT).notNull(),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by'),
		updatedBy: uuid('updated_by')
	},
	(table) => [
		index('idx_layanan_lab_pengujian_penomoran_id').on(table.penomoranId),
		uniqueIndex('uq_layanan_lab_pengujian_penomoran_nomor_urut')
			.on(table.penomoranId, table.nomorUrut)
			.where(sql`${table.nomorUrut} IS NOT NULL`),

		foreignKey({
			name: 'fk_layanan_lab_pengujian_klasifikasi_id',
			columns: [table.klasifikasiId],
			foreignColumns: [suratKlasifikasi.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_penomoran_id',
			columns: [table.penomoranId],
			foreignColumns: [penomoran.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_permohonan_id',
			columns: [table.permohonanId],
			foreignColumns: [labPermohonan.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_titik_pantau_id',
			columns: [table.titikPantauId],
			foreignColumns: [labTitikPantau.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_kop_surat_id',
			columns: [table.kopSuratId],
			foreignColumns: [kopSurat.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_penandatangan1',
			columns: [table.penandatangan1Id],
			foreignColumns: [pegawai.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_penandatangan2',
			columns: [table.penandatangan2Id],
			foreignColumns: [pegawai.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);

export const labPengujianDetail = pgTable(
	'dt_layanan_lab_pengujian_detail',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		pengujianId: uuid('pengujian_id').notNull(),
		parameterId: uuid('parameter_id').notNull(),
		metodeId: uuid('metode_id').notNull(),
		petugasPengujiId: uuid('petugas_penguji_id').notNull(),
		petugasPengujiNama: varchar('petugas_penguji_nama', { length: 127 }).notNull(),
		petugasPengujiNip: varchar('petugas_penguji_nip', { length: 127 }).notNull(),
		petugasPengujiJabatan: varchar('petugas_penguji_jabatan', { length: 127 }).notNull(),
		petugasPengujiPangkat: varchar('petugas_penguji_pangkat', { length: 127 }).notNull(),
		bakuMutuId: uuid('baku_mutu_id'),
		namaParameter: varchar('nama_parameter', { length: 127 }).notNull(),
		kelompokParameter: varchar('kelompok_parameter', { length: 63 }).notNull().default('Kimia'),
		satuan: varchar('satuan', { length: 31 }).notNull(),
		metode: varchar('metode_analisis', { length: 127 }).notNull(),
		hasil: text('hasil'),
		bakuMutu: text('baku_mutu'),
		jenisRumus: jenisRumusEnum('jenis_rumus'),
		rasioCiLij: numeric('rasio_ci_lij', { precision: 15, scale: 6 }),
		rasioCiLijBaru: numeric('rasio_ci_lij_baru', { precision: 15, scale: 6 }),
		keterangan: text('keterangan'),
		status: smallint('status').default(STATUS.ACTIVE).notNull(),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by'),
		updatedBy: uuid('updated_by')
	},
	(table) => [
		index('idx_layanan_lab_pengujian_detail_pengujian_id').on(table.pengujianId),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_detail_petugas_penguji',
			columns: [table.petugasPengujiId],
			foreignColumns: [pegawai.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_detail_pengujian_id',
			columns: [table.pengujianId],
			foreignColumns: [labPengujian.id]
		})
			.onDelete('cascade')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_detail_parameter_id',
			columns: [table.parameterId],
			foreignColumns: [labParameter.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_detail_metode_id',
			columns: [table.metodeId],
			foreignColumns: [labMetodeParameter.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_detail_baku_mutu_id',
			columns: [table.bakuMutuId],
			foreignColumns: [labBakuMutu.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_detail_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_pengujian_detail_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);
