import { sql } from 'drizzle-orm';
import {
	foreignKey,
	index,
	integer,
	pgTable,
	smallint,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';

export const skpd = pgTable(
	'dt_umum_skpd',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		kode: varchar('kode', { length: 63 }).notNull(),
		skpdId: uuid('skpd_id'),
		nama: varchar('nama', { length: 255 }).notNull(),
		singkatan: varchar('singkatan', { length: 63 }),
		isSkpd: smallint('is_skpd').notNull().default(0),
		isSubUnit: smallint('is_sub_unit').notNull().default(0),
		status: smallint('status').notNull().default(STATUS.DRAFT),
		isDefault: smallint('is_default').notNull().default(0),
		sipdDaerahId: integer('sipd_daerah_id'),
		sipdKecamatanId: integer('sipd_kecamatan_id'),
		sipdId: integer('sipd_id'),
		sipdSkpdId: integer('sipd_skpd_id'),
		sipdBidurIds: integer('sipd_bidur_ids').array().notNull().default(sql`array[]::integer[]`),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [
		index('idx_umum_skpd_search').using(
			'gin',
			sql`(coalesce(${table.nama}, '') || ' ' || coalesce(${table.kode}, '')) gin_trgm_ops`
		),
		index('idx_umum_skpd_skpd_id').on(table.skpdId),
		index('idx_umum_skpd_is_default').on(table.isDefault).where(sql`${table.isDefault} = 1`),
		foreignKey({ name: 'fk_umum_skpd_skpd_id', columns: [table.skpdId], foreignColumns: [table.id] })
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_skpd_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_skpd_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
