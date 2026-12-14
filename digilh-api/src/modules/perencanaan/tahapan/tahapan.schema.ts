import { foreignKey, integer, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';

export const tahapan = pgTable(
	'dt_perencanaan_tahapan',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		namaTahap: varchar('nama_tahap', { length: 255 }).notNull(),
		statusTahap: varchar('status_tahap', { length: 63 }),
		tipeTahap: varchar('tipe_tahap', { length: 63 }),
		status: integer('status').notNull(),

		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		updatedBy: uuid('updated_by').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		createdBy: uuid('created_by').notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_tahapan_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_tahapan_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
