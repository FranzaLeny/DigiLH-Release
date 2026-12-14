import {
	foreignKey,
	integer,
	pgTable,
	smallint,
	timestamp,
	uniqueIndex,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { user } from '@modules/sistem/auth/auth.schema';
import { STATUS } from '@/core/constants/status';
import { UUID_GENERATOR } from '@/core/constants/uuid';

export const satuan = pgTable(
	'dt_perencanaan_satuan',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		namaSatuan: varchar('nama_satuan', { length: 255 }).notNull(),
		status: smallint('status').notNull().default(STATUS.DRAFT),
		sipdId: integer('sipd_id'),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_satuan_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_satuan_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		uniqueIndex('uq_perencanaan_satuan_sipd_id').on(table.sipdId)
	]
);
