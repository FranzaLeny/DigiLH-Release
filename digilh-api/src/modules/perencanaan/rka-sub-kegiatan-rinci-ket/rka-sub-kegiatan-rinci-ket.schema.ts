import {
	foreignKey,
	index,
	integer,
	pgTable,
	timestamp,
	uniqueIndex,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';

export const rkaSubGiatRinciKet = pgTable(
	'dt_perencanaan_rka_sub_giat_rinci_ket',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		nama: varchar('nama', { length: 511 }).notNull(),
		rkaSubGiatAktifId: uuid('rka_sub_giat_aktif_id').notNull(),

		sipdKetSubBlId: integer('sipd_ket_sub_bl_id'),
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
		index('idx_perencanaan_rka_sub_giat_rinci_ket_rka_sub_giat_id').on(table.rkaSubGiatAktifId),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_rinci_ket_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_rinci_ket_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		uniqueIndex('uq_perencanaan_rka_sub_giat_rinci_ket_sipd_ket_sub_bl_id').on(table.sipdKetSubBlId)
	]
);
