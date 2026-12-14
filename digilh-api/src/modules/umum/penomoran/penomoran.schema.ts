import { sql } from 'drizzle-orm';
import {
	boolean,
	date,
	foreignKey,
	index,
	integer,
	pgEnum,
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
import { skpd } from '@modules/umum/skpd/skpd.schema';
import { KATEGORI_SURAT } from '@/core/constants/surat';

export const jenisNaskah = pgTable(
	'dt_umum_jenis_naskah',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		nama: varchar('nama', { length: 127 }).notNull().unique(),
		kode: varchar('kode', { length: 31 }),
		isTerpusat: boolean('is_terpusat').notNull().default(false),
		deskripsi: varchar('deskripsi', { length: 255 }),
		status: smallint('status').notNull().default(STATUS.ACTIVE),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [
		index('idx_umum_jenis_naskah_search').using(
			'gin',
			sql`(coalesce(${table.nama}, '') || ' ' || coalesce(${table.kode}, '')) gin_trgm_ops`
		)
	]
);

export const penomoranKategoriEnum = pgEnum('penomoran_kategori_enum', KATEGORI_SURAT);

export const penomoran = pgTable(
	'dt_umum_penomoran',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		jenisNaskahId: uuid('jenis_naskah_id').notNull(),
		kategori: penomoranKategoriEnum('kategori').notNull().default('SURAT-KELUAR'),

		tahun: integer('tahun').notNull(),
		skpdId: uuid('skpd_id').notNull(),
		nama: varchar('nama', { length: 255 }).notNull(),
		kode: varchar('kode', { length: 63 }),
		template: varchar('template', { length: 127 }),
		kodeSkpd: varchar('kode_skpd', { length: 63 }),
		nomorUrut: integer('nomor_urut').notNull().default(0),
		tanggalTerakhir: date('tanggal_terakhir'),
		deskripsi: varchar('deskripsi', { length: 255 }),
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
		index('idx_umum_penomoran_search').using('gin', sql`(coalesce(${table.nama}, '')) gin_trgm_ops`),
		index('idx_umum_penomoran_jenis_naskah_id').on(table.jenisNaskahId),

		uniqueIndex('uq_umum_penomoran_jenis_naskah_skpd_tahun')
			.on(table.jenisNaskahId, table.skpdId, table.tahun)
			.where(sql`${table.status} = ${sql.raw(String(STATUS.ACTIVE))}`),
		foreignKey({
			name: 'fk_umum_penomoran_jenis_naskah_id',
			columns: [table.jenisNaskahId],
			foreignColumns: [jenisNaskah.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_penomoran_skpd_id',
			columns: [table.skpdId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_penomoran_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_penomoran_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
