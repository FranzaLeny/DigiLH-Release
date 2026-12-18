import { sql } from 'drizzle-orm';
import {
	date,
	foreignKey,
	index,
	integer,
	pgTable,
	smallint,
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
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';
import { suratKeluar } from '@modules/umum/surat-keluar/surat-keluar.schema';

export const suratPengantar = pgTable(
	'dt_umum_surat_pengantar',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		suratKeluarId: uuid('surat_keluar_id'),
		skpdId: uuid('skpd_id').notNull(),
		penomoranId: uuid('penomoran_id').notNull(),
		klasifikasiId: uuid('klasifikasi_id').notNull(),
		kopSuratId: uuid('kop_surat_id'),
		namaSkpd: varchar('nama_skpd', { length: 255 }).notNull(),
		tanggal: varchar('tanggal', { length: 31 }).notNull(),
		noTemplate: varchar('no_template', { length: 127 }),
		noUrut: integer('no_urut').notNull().default(0),
		tujuan: varchar('tujuan', { length: 511 }).array().notNull(),
		tempatTujuan: varchar('tempat_tujuan', { length: 255 }),
		tembusan: varchar('tembusan', { length: 511 }).array().notNull(),
		perihal: varchar('perihal', { length: 511 }).notNull(),
		isiRingkas: varchar('isi_ringkas', { length: 511 }).notNull(),
		sifat: varchar('sifat', { length: 63 }).notNull(),
		tahun: integer('tahun').notNull(),
		keterangan: varchar('keterangan', { length: 255 }),

		pegawaiTtdId: uuid('pegawai_ttd_id'),
		namaTtd: varchar('nama_ttd', { length: 127 }).notNull(),
		jabatanTtd: varchar('jabatan_ttd', { length: 255 }),
		pangkatTtd: varchar('pangkat_ttd', { length: 127 }),
		nipTtd: varchar('nip_ttd', { length: 31 }),
		tempatTtd: varchar('tempat_ttd', { length: 127 }).notNull(),

		tanggalTerima: date('tanggal_terima'),
		namaPenerima: varchar('nama_penerima', { length: 127 }),
		jabatanPenerima: varchar('jabatan_penerima', { length: 255 }),
		nipPenerima: varchar('nip_penerima', { length: 31 }),
		kontakPenerima: varchar('kontak_penerima', { length: 63 }),
		catatanTerima: varchar('catatan_terima', { length: 511 }),

		status: smallint('status').notNull().default(STATUS.DRAFT),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [
		uniqueIndex('uq_umum_surat_pengantar_surat_keluar_id').on(table.suratKeluarId),
		index('idx_umum_surat_pengantar_search').using(
			'gin',
			sql`(coalesce(${table.perihal}, '') || ' ' || coalesce(${table.namaSkpd}, '') || ' ' || coalesce(${table.tempatTujuan}, '') || ' ' || coalesce(${table.noTemplate}, '')) gin_trgm_ops`
		),
		index('idx_umum_surat_pengantar_skpd_tahun_status').on(table.skpdId, table.tahun, table.status),
		index('idx_umum_surat_pengantar_penomoran_id').on(table.penomoranId),
		foreignKey({
			name: 'fk_umum_surat_pengantar_surat_keluar_id',
			columns: [table.suratKeluarId],
			foreignColumns: [suratKeluar.id]
		})
			.onDelete('restrict')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_pengantar_skpd_id',
			columns: [table.skpdId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_pengantar_penomoran_id',
			columns: [table.penomoranId],
			foreignColumns: [penomoran.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_pengantar_klasifikasi_id',
			columns: [table.klasifikasiId],
			foreignColumns: [suratKlasifikasi.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_pengantar_kop_surat_id',
			columns: [table.kopSuratId],
			foreignColumns: [kopSurat.id]
		})
			.onDelete('set null')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_pengantar_pegawai_ttd_id',
			columns: [table.pegawaiTtdId],
			foreignColumns: [pegawai.id]
		})
			.onDelete('set null')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_pengantar_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_pengantar_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const suratPengantarItem = pgTable(
	'dt_umum_surat_pengantar_item',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		suratPengantarId: uuid('surat_pengantar_id').notNull(),
		nomorUrut: integer('nomor_urut').notNull().default(1),
		uraian: varchar('uraian', { length: 511 }).notNull(),
		banyaknya: varchar('banyaknya', { length: 127 }).notNull(),
		keterangan: varchar('keterangan', { length: 511 })
	},
	(table) => [
		index('idx_umum_surat_pengantar_item_parent').on(table.suratPengantarId, table.nomorUrut),
		foreignKey({
			name: 'fk_umum_surat_pengantar_item_parent_id',
			columns: [table.suratPengantarId],
			foreignColumns: [suratPengantar.id]
		})
			.onDelete('cascade')
			.onUpdate('no action')
	]
);
