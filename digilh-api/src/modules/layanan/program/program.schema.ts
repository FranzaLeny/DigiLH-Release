import {
	foreignKey,
	index,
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

export const program = pgTable(
	'dt_layanan_program',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		judul: varchar('judul', { length: 255 }).notNull(),
		slug: varchar('slug', { length: 255 }).notNull(),
		kategori: varchar('kategori', { length: 127 }).notNull(),
		highlight: varchar('highlight', { length: 127 }).notNull(),
		ringkasan: text('ringkasan').notNull(),
		deskripsi: text('deskripsi'),
		gambarSampul: varchar('gambar_sampul', { length: 511 }),
		targetWilayah: varchar('target_wilayah', { length: 255 }),
		urutan: smallint('urutan').default(0).notNull(),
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
		uniqueIndex('idx_layanan_program_slug').on(table.slug),
		index('idx_layanan_program_status_urutan').on(table.status, table.urutan),
		foreignKey({
			name: 'fk_layanan_program_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_program_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade')
	]
);
