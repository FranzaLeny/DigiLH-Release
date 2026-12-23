import { sql } from 'drizzle-orm';
import {
	foreignKey,
	index,
	jsonb,
	pgTable,
	smallint,
	text,
	timestamp,
	uniqueIndex,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';

export const organisasi = pgTable(
	'dt_sistem_organisasi',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),

		nama: varchar('nama', { length: 255 }).notNull(),
		singkatan: varchar('singkatan', { length: 31 }),
		deskripsi: text('deskripsi').notNull(),
		visi: text('visi').notNull(),
		misi: jsonb('misi').$type<string[]>().default(sql`'[]'::jsonb`).notNull(),
		pengumuman: text('pengumuman'),

		alamatJalan: varchar('alamat_jalan', { length: 255 }).notNull(),
		desaKel: varchar('desa_kel', { length: 127 }),
		kecamatan: varchar('kecamatan', { length: 127 }),
		kabupatenKota: varchar('kabupaten_kota', { length: 127 }).default('Lembata').notNull(),
		provinsi: varchar('provinsi', { length: 127 }).default('Nusa Tenggara Timur').notNull(),
		kodePos: varchar('kode_pos', { length: 15 }).default('86611'),

		notelp: varchar('notelp', { length: 63 }),
		whatsapp: varchar('whatsapp', { length: 31 }),
		email: varchar('email', { length: 127 }),

		logoUrl: varchar('logo_url', { length: 511 }),
		facebookUrl: varchar('facebook_url', { length: 255 }),
		instagramUrl: varchar('instagram_url', { length: 255 }),
		youtubeUrl: varchar('youtube_url', { length: 255 }),
		twitterUrl: varchar('twitter_url', { length: 255 }),

		heroBannerUrl: varchar('hero_banner_url', { length: 511 }),
		heroTitle: varchar('hero_title', { length: 255 }),
		heroDeskripsi: text('hero_deskripsi'),

		latitude: varchar('latitude', { length: 63 }).default('-8.392526772110958'),
		longitude: varchar('longitude', { length: 63 }).default('123.41397774603502'),
		mapUrl: text('map_url'),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by'),
		updatedBy: uuid('updated_by')
	},
	(table) => [
		uniqueIndex('uq_sistem_organisasi_singleton').on(sql`(true)`),
		foreignKey({
			name: 'fk_sistem_organisasi_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_sistem_organisasi_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade')
	]
);

export const subOrganisasi = pgTable(
	'dt_sistem_sub_organisasi',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		organisasiId: uuid('organisasi_id').notNull(),

		nama: varchar('nama', { length: 255 }).notNull(),
		tugas: text('tugas'),
		fungsi: jsonb('fungsi').$type<string[]>().default(sql`'[]'::jsonb`).notNull(),
		namaKepala: varchar('nama_kepala', { length: 127 }),
		imageUrl: varchar('image_url', { length: 511 }),
		urutan: smallint('urutan').default(0).notNull(),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by'),
		updatedBy: uuid('updated_by')
	},
	(table) => [
		index('idx_sistem_sub_organisasi_organisasi_id').on(table.organisasiId),
		index('idx_sistem_sub_organisasi_urutan').on(table.urutan),
		foreignKey({
			name: 'fk_sistem_sub_organisasi_organisasi_id',
			columns: [table.organisasiId],
			foreignColumns: [organisasi.id]
		})
			.onDelete('cascade')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_sistem_sub_organisasi_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_sistem_sub_organisasi_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade')
	]
);
