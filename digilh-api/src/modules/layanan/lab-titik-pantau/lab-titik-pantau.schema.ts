import { sql } from 'drizzle-orm';
import {
	foreignKey,
	index,
	numeric,
	pgTable,
	smallint,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';

export const labTitikPantau = pgTable(
	'dt_layanan_lab_titik_pantau',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		nama: varchar('nama', { length: 127 }).notNull(),
		alamat: varchar('alamat', { length: 255 }).notNull(),
		latitude: numeric('latitude', { precision: 12, scale: 8 }),
		longitude: numeric('longitude', { precision: 12, scale: 8 }),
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
		index('idx_layanan_lab_titik_pantau_nama_titik').using('gin', sql`${table.nama} gin_trgm_ops`),
		foreignKey({
			name: 'fk_layanan_lab_titik_pantau_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_titik_pantau_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);
