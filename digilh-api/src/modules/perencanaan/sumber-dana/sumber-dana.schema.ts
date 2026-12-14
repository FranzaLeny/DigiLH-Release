import {
	foreignKey,
	index,
	integer,
	pgTable,
	primaryKey,
	smallint,
	timestamp,
	uniqueIndex,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { user } from '@modules/sistem/auth/auth.schema';
import { STATUS } from '@/core/constants/status';
import { UUID_GENERATOR } from '@/core/constants/uuid';

export const sumberDana = pgTable(
	'dt_perencanaan_sumber_dana',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		kodeDana: varchar('kode_dana', { length: 63 }).notNull(),
		namaDana: varchar('nama_dana', { length: 511 }).notNull(),
		level: smallint('level').notNull().default(1),
		status: smallint('status').notNull().default(STATUS.DRAFT),
		setInput: smallint('set_input').notNull().default(1),
		setKabKota: smallint('set_kab_kota').notNull().default(1),
		setProv: smallint('set_prov').notNull().default(0),
		sipdId: integer('sipd_id'),
		sipdDaerahId: integer('sipd_daerah_id'),
		sipdJnsDanaId: integer('sipd_jns_dana_id'),
		sipdTypeDanaId: smallint('sipd_type_dana_id'),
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
			name: 'fk_perencanaan_sumber_dana_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_sumber_dana_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		uniqueIndex('uq_perencanaan_sumber_dana_sipd_id').on(table.sipdId)
	]
);

export const mapSumberDanaTahun = pgTable(
	'dt_perencanaan_sumber_dana_tahun',
	{ tahun: integer('tahun').notNull(), sumberDanaId: uuid('sumber_dana_id').notNull() },
	(table) => [
		primaryKey({ columns: [table.tahun, table.sumberDanaId] }),
		index('idx_perencanaan_sumber_dana_tahun_cursor').on(table.tahun, table.sumberDanaId),
		foreignKey({
			name: 'fk_perencanaan_sumber_dana_tahun_sumber_dana_id',
			columns: [table.sumberDanaId],
			foreignColumns: [sumberDana.id]
		})
			.onDelete('cascade')
			.onUpdate('cascade')
	]
);
