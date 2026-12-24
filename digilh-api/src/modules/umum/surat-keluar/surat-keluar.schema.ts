import { sql } from 'drizzle-orm';
import {
	foreignKey,
	index,
	integer,
	pgEnum,
	pgTable,
	smallint,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import { KATEGORI_SURAT_KELUAR } from '@core/constants/surat';
import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';
import { suratKlasifikasi } from '@modules/umum/klasifikasi-surat/klasifikasi-surat.schema';
import { penomoran } from '@modules/umum/penomoran/penomoran.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

export const suratKeluarKategoriEnum = pgEnum('surat_keluar_kategori_enum', KATEGORI_SURAT_KELUAR);

export const suratKeluar = pgTable(
	'dt_umum_surat_keluar',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		skpdId: uuid('skpd_id').notNull(),
		penomoranId: uuid('penomoran_id').notNull(),
		kategori: suratKeluarKategoriEnum('kategori').notNull().default('SURAT-KELUAR'),

		klasifikasiId: uuid('klasifikasi_id').notNull(),
		namaSkpd: varchar('nama_skpd', { length: 255 }).notNull(),
		tanggal: varchar('tanggal', { length: 31 }).notNull(),
		noTemplate: varchar('no_template', { length: 127 }),
		noUrut: integer('no_urut').notNull().default(0),
		tujuan: varchar('tujuan', { length: 511 }).array().notNull(),
		tembusan: varchar('tembusan', { length: 511 }).array().notNull(),
		perihal: varchar('perihal', { length: 511 }).notNull(),
		isiRingkas: varchar('isi_ringkas', { length: 511 }).notNull(),
		sifat: varchar('sifat', { length: 63 }).notNull(),
		tahun: integer('tahun').notNull(),
		keterangan: varchar('keterangan', { length: 255 }),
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
		index('idx_umum_surat_keluar_search').using(
			'gin',
			sql`(coalesce(${table.perihal}, '') || ' ' || coalesce(${table.namaSkpd}, '')) gin_trgm_ops`
		),
		foreignKey({
			name: 'fk_umum_surat_keluar_skpd_id',
			columns: [table.skpdId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_keluar_penomoran_id',
			columns: [table.penomoranId],
			foreignColumns: [penomoran.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_keluar_klasifikasi_id',
			columns: [table.klasifikasiId],
			foreignColumns: [suratKlasifikasi.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_keluar_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_keluar_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
