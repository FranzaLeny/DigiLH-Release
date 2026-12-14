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

import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';

export const rkaSubGiatRinciKel = pgTable(
	'dt_perencanaan_rka_sub_giat_rinci_kel',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),

		nama: varchar('nama', { length: 511 }).notNull(),
		isPaket: smallint('is_paket').notNull().default(0),
		namaJenisBarjas: varchar('nama_jenis_barjas', { length: 255 }),
		namaMetodeBarjas: varchar('nama_metode_barjas', { length: 255 }),

		rkaSubGiatAktifId: uuid('rka_sub_giat_id').notNull(),

		sipdId: integer('sipd_id'),
		sipdUnikId: varchar('sipd_unik_id', { length: 63 }),
		sipdDanaId: integer('sipd_dana_id'),
		sipdJenisBarjasId: integer('sipd_jenis_barjas_id'),
		sipdMetodeBarjasId: integer('sipd_metode_barjas_id'),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		index('idx_perencanaan_rka_sub_giat_rinci_kel_rka_sub_giat_id').on(table.rkaSubGiatAktifId),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_rinci_kel_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_rinci_kel_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);
