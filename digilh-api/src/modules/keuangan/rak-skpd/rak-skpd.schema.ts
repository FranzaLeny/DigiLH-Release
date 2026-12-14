import {
	bigint,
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

export const rakSkpd = pgTable(
	'dt_keuangan_rak_skpd',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		daerahId: uuid('daerah_id').notNull(),
		skpdId: uuid('skpd_id').notNull(),
		jadwalId: uuid('jadwal_anggaran_id').notNull(),
		kodeSkpd: varchar('kode_skpd', { length: 127 }).notNull(),
		namaSkpd: varchar('nama_skpd', { length: 511 }).notNull(),
		nilai: bigint('nilai', { mode: 'number' }).notNull(),
		nilaiRak: bigint('nilai_rak', { mode: 'number' }).notNull(),
		status: integer('status').notNull(),
		tahun: integer('tahun').notNull(),

		sipdJadwalId: integer('sipd_jadwal_id'),
		sipdDaerahId: integer('sipd_daerah_id'),
		sipdSkpdId: integer('sipd_skpd_id'),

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
			name: 'fk_keuangan_rak_skpd_jadwal_id',
			columns: [table.jadwalId],
			foreignColumns: [rkaJadwal.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),

		foreignKey({
			name: 'fk_keuangan_rak_skpd_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_keuangan_rak_skpd_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		uniqueIndex('uq_keuangan_rak_skpd_unique').on(table.skpdId, table.jadwalId)
	]
);
