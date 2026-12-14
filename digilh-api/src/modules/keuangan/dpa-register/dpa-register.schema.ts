import {
	foreignKey,
	integer,
	pgTable,
	timestamp,
	uniqueIndex,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { UUID_GENERATOR } from '@core/constants/uuid';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { user } from '@modules/sistem/auth/auth.schema';

export const dpaRegister = pgTable(
	'dt_keuangan_dpa_register',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		sipdJadwalId: integer('sipd_jadwal_id'),
		sipdDaerahId: integer('sipd_daerah_id'),
		sipdSkpdId: integer('sipd_skpd_id'),
		jadwalId: uuid('jadwal_id').notNull(),
		skpdId: uuid('skpd_id').notNull(),
		daerahId: uuid('daerah_id').notNull(),
		nomorDpa: varchar('nomor_dpa', { length: 255 }).notNull(),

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
			name: 'fk_keuangan_dpa_register_jadwal_id',
			columns: [table.jadwalId],
			foreignColumns: [rkaJadwal.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_keuangan_dpa_register_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_keuangan_dpa_register_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		uniqueIndex('uq_keuangan_dpa_register_unique').on(table.skpdId, table.jadwalId)
	]
);
