import {
	foreignKey,
	index,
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

export const faq = pgTable(
	'dt_layanan_faq',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		kategori: varchar('kategori', { length: 127 }).default('Umum').notNull(),
		pertanyaan: text('pertanyaan').notNull(),
		jawaban: text('jawaban').notNull(),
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
		index('idx_layanan_faq_status_urutan').on(table.status, table.urutan),
		foreignKey({
			name: 'fk_layanan_faq_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_faq_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade')
	]
);
