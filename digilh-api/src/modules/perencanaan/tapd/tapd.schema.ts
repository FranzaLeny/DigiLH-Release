import {
	foreignKey,
	integer,
	pgTable,
	smallint,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';

const now = () => new Date();

export const tapd = pgTable(
	'dt_perencanaan_tapd',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		nama: varchar('nama', { length: 255 }).notNull(),
		status: smallint('status').notNull(),
		isDefault: smallint('is_default').notNull(),
		tahun: integer('tahun'),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		updatedBy: uuid('updated_by').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		createdBy: uuid('created_by').notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_tapd_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_tapd_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const tapdAnggota = pgTable(
	'dt_perencanaan_tapd_anggota',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		tapdId: uuid('tapd_id').notNull(),
		nip: varchar('nip', { length: 63 }).notNull(),
		nama: varchar('nama', { length: 255 }).notNull(),
		jabatan: varchar('jabatan', { length: 255 }).notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_tapd_anggota_tapd_id',
			columns: [table.tapdId],
			foreignColumns: [tapd.id]
		})
			.onDelete('cascade')
			.onUpdate('no action')
	]
);
