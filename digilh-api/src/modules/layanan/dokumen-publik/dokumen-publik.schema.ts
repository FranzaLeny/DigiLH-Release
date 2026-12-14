import {
	boolean,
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

export const kategoriDokumen = pgTable(
	'dt_layanan_kategori_dokumen',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		nama: varchar('nama', { length: 127 }).notNull(),
		slug: varchar('slug', { length: 127 }).notNull(),
		deskripsi: varchar('deskripsi', { length: 255 }),
		urutan: smallint('urutan').default(0).notNull(),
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
		uniqueIndex('idx_layanan_kategori_dokumen_slug').on(table.slug),
		foreignKey({
			name: 'fk_layanan_kategori_dokumen_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_kategori_dokumen_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade')
	]
);

export const dokumenPublik = pgTable(
	'dt_layanan_dokumen_publik',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		kategoriId: uuid('kategori_id').notNull(),
		judul: varchar('judul', { length: 255 }).notNull(),
		slug: varchar('slug', { length: 255 }).notNull(),
		nomorDokumen: varchar('nomor_dokumen', { length: 127 }),
		tahun: varchar('tahun', { length: 15 }).notNull(),
		deskripsi: text('deskripsi'),
		fileUrl: varchar('file_url', { length: 511 }).notNull(),
		fileTipe: varchar('file_tipe', { length: 31 }).default('pdf').notNull(),
		fileUkuran: varchar('file_ukuran', { length: 63 }).notNull(),
		fileSizeBytes: integer('file_size_bytes'),
		apakahUnggulan: boolean('apakah_unggulan').default(false).notNull(),
		status: smallint('status').default(STATUS.DRAFT).notNull(),
		publishedAt: timestamp('published_at', { withTimezone: true }).defaultNow().notNull(),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by'),
		updatedBy: uuid('updated_by')
	},
	(table) => [
		uniqueIndex('idx_layanan_dokumen_publik_slug').on(table.slug),
		index('idx_layanan_dokumen_publik_kategori').on(table.kategoriId),
		index('idx_layanan_dokumen_publik_tahun').on(table.tahun),
		index('idx_layanan_dokumen_publik_status').on(table.status),
		index('idx_layanan_dokumen_publik_published_at').on(table.publishedAt),
		foreignKey({
			name: 'fk_layanan_dokumen_publik_kategori',
			columns: [table.kategoriId],
			foreignColumns: [kategoriDokumen.id]
		})
			.onDelete('restrict')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_dokumen_publik_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_dokumen_publik_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade')
	]
);
