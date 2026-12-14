import { sql } from 'drizzle-orm';
import {
	foreignKey,
	index,
	pgTable,
	smallint,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import { user } from '@modules/sistem/auth/auth.schema';

export const pangkatGolongan = pgTable(
	'dt_umum_pangkat_golongan',
	{
		kode: varchar('kode', { length: 15 }).notNull().primaryKey(),
		pangkat: varchar('pangkat', { length: 63 }),
		golongan: varchar('golongan', { length: 63 }).notNull(),
		ruang: varchar('ruang', { length: 63 }),
		keterangan: varchar('keterangan', { length: 255 }),
		status: smallint('status').notNull().default(STATUS.DRAFT),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [
		index('idx_umum_pangkat_golongan_search').using(
			'gin',
			sql`(coalesce(${table.pangkat}, '') || ' ' || coalesce(${table.golongan}, '') || ' ' || coalesce(${table.ruang}, '') || ' ' || coalesce(${table.keterangan}, '')) gin_trgm_ops`
		),
		foreignKey({
			name: 'fk_umum_pangkat_golongan_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_pangkat_golongan_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
