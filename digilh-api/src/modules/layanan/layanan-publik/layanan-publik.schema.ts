import {
	foreignKey,
	index,
	jsonb,
	pgTable,
	smallint,
	text,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';

export const layananPublik = pgTable(
	'dt_layanan_publik',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		nama: varchar('nama', { length: 255 }).notNull(),
		deskripsi: text('deskripsi').notNull(),
		url: varchar('url', { length: 511 }),
		sasaran: varchar('sasaran', { length: 127 }),
		waktuProses: varchar('waktu_proses', { length: 127 }),
		persyaratan: jsonb('persyaratan').$type<string[]>(),
		prosedur: jsonb('prosedur').$type<string[]>(),
		actionLabel: varchar('action_label', { length: 63 }),
		kontak: varchar('kontak', { length: 63 }),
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
		index('idx_layanan_publik_landing').on(table.status, table.urutan),
		foreignKey({
			name: 'fk_layanan_publik_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_publik_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade')
	]
);
