import { sql } from 'drizzle-orm';
import {
	date,
	foreignKey,
	index,
	integer,
	pgTable,
	smallint,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';
import { pegawai } from '@modules/umum/pegawai/pegawai.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

export const suratMasuk = pgTable(
	'dt_umum_surat_masuk',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		skpdId: uuid('skpd_id').notNull(),
		namaSkpd: varchar('nama_skpd', { length: 255 }).notNull(),
		penomoranId: uuid('penomoran_id').notNull(),
		tahun: integer('tahun').notNull(),
		noUrut: integer('no_urut').notNull().default(0),
		noBerkas: varchar('no_berkas', { length: 63 }),
		pengirim: varchar('pengirim', { length: 255 }).notNull(),
		tanggalSurat: date('tanggal_surat').notNull(),
		noSurat: varchar('no_surat', { length: 127 }).notNull(),
		perihal: varchar('perihal', { length: 511 }).notNull(),
		noPetunjuk: varchar('no_petunjuk', { length: 63 }),
		noPaket: varchar('no_paket', { length: 63 }),
		sifat: varchar('sifat', { length: 63 }).notNull(),
		tanggalTerima: date('tanggal_terima').notNull(),
		pegawaiId: uuid('pegawai_id'),
		namaPenerima: varchar('nama_penerima', { length: 127 }).notNull(),
		nipPenerima: varchar('nip_penerima', { length: 31 }),
		pangkatPenerima: varchar('pangkat_penerima', { length: 127 }),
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
		index('idx_umum_surat_masuk_search').using(
			'gin',
			sql`(coalesce(${table.noSurat}, '') || ' ' || coalesce(${table.pengirim}, '') || ' ' || coalesce(${table.perihal}, '')) gin_trgm_ops`
		),
		index('idx_umum_surat_masuk_skpd_tahun').on(table.skpdId, table.tahun),
		index('idx_umum_surat_masuk_penomoran_id').on(table.penomoranId),
		foreignKey({
			name: 'fk_umum_surat_masuk_skpd_id',
			columns: [table.skpdId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_masuk_penomoran_id',
			columns: [table.penomoranId],
			foreignColumns: [penomoran.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_masuk_pegawai_id',
			columns: [table.pegawaiId],
			foreignColumns: [pegawai.id]
		})
			.onDelete('set null')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_masuk_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_masuk_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
