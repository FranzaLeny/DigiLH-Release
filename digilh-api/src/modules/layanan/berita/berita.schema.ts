import { sql } from 'drizzle-orm';
import {
	boolean,
	foreignKey,
	index,
	integer,
	jsonb,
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

export const kategoriBerita = pgTable(
	'dt_layanan_kategori_berita',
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
		uniqueIndex('idx_layanan_kategori_berita_slug').on(table.slug),
		foreignKey({
			name: 'fk_layanan_kategori_berita_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_kategori_berita_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade')
	]
);

export const berita = pgTable(
	'dt_layanan_berita',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		kategoriId: uuid('kategori_id').notNull(),
		judul: varchar('judul', { length: 255 }).notNull(),
		slug: varchar('slug', { length: 255 }).notNull(),
		ringkasan: text('ringkasan').notNull(),
		konten: jsonb('konten').$type<Record<string, unknown>>().notNull(),
		tags: text('tags').array(),
		gambarSampul: varchar('gambar_sampul', { length: 511 }),
		captionGambar: varchar('caption_gambar', { length: 255 }),
		waktuBaca: varchar('waktu_baca', { length: 63 }),
		lampiran: varchar('lampiran', { length: 511 }),
		penulis: varchar('penulis', { length: 127 }),
		apakahHeadline: boolean('apakah_headline').default(false).notNull(),
		views: integer('views').default(0).notNull(),
		status: smallint('status').default(STATUS.DRAFT).notNull(),
		publishedAt: timestamp('published_at', { withTimezone: true }),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by'),
		updatedBy: uuid('updated_by')
	},
	(table) => [
		uniqueIndex('idx_layanan_berita_slug').on(table.slug),
		index('idx_layanan_berita_kategori').on(table.kategoriId),
		index('idx_layanan_berita_status_published').on(table.status, table.publishedAt),
		index('idx_layanan_berita_tags').using('gin', table.tags),
		index('idx_layanan_berita_search').using(
			'gin',
			sql`(coalesce(${table.judul}, '') || ' ' || coalesce(${table.ringkasan}, '')) gin_trgm_ops`
		),
		foreignKey({
			name: 'fk_layanan_berita_kategori',
			columns: [table.kategoriId],
			foreignColumns: [kategoriBerita.id]
		})
			.onDelete('restrict')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_berita_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_berita_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade')
	]
);
