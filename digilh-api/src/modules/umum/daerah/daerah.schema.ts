import { sql } from 'drizzle-orm';
import {
	foreignKey,
	index,
	integer,
	pgTable,
	smallint,
	text,
	timestamp,
	uuid
} from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';

export const daerah = pgTable(
	'dt_umum_daerah',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		namaDaerah: text('nama_daerah').notNull(),
		level: integer('level').notNull(),
		propId: uuid('prop_id'),
		kabKotaId: uuid('kab_kota_id'),
		camatId: uuid('camat_id'),
		lurahId: uuid('lurah_id'),

		sipdIdProp: integer('sipd_id_prop'),
		sipdIdKabKota: integer('sipd_id_kab_kota'),
		sipdIdCamat: integer('sipd_id_camat'),
		sipdIdLurah: integer('sipd_id_lurah'),

		isDesa: integer('is_desa').notNull(),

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
		index('idx_umum_daerah_search').using(
			'gin',
			sql`(coalesce(${table.namaDaerah}, '')) gin_trgm_ops`
		),
		foreignKey({
			name: 'fk_umum_daerah_prop_id',
			columns: [table.propId],
			foreignColumns: [table.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_umum_daerah_kab_kota_id',
			columns: [table.kabKotaId],
			foreignColumns: [table.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_umum_daerah_camat_id',
			columns: [table.camatId],
			foreignColumns: [table.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_umum_daerah_lurah_id',
			columns: [table.lurahId],
			foreignColumns: [table.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_umum_daerah_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_umum_daerah_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);
