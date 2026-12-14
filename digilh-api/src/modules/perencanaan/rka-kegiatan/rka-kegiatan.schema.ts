import {
	doublePrecision,
	foreignKey,
	index,
	integer,
	pgTable,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { UUID_GENERATOR } from '@core/constants/uuid';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { user } from '@modules/sistem/auth/auth.schema';

const now = () => new Date();

export const rkaGiat = pgTable(
	'dt_perencanaan_rka_kegiatan',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		sipdBlId: integer('sipd_bl_id'),
		giatId: uuid('giat_id').notNull(),
		kodeBl: varchar('kode_bl', { length: 255 }),
		sasaran: varchar('sasaran', { length: 511 }).notNull(),
		jadwalId: uuid('jadwal_id').notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		updatedBy: uuid('updated_by').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		createdBy: uuid('created_by').notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_rka_kegiatan_jadwal_id',
			columns: [table.jadwalId],
			foreignColumns: [rkaJadwal.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_kegiatan_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_kegiatan_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const rkaGiatCapaian = pgTable(
	'dt_perencanaan_rka_giat_capaian',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		tolakUkur: varchar('tolak_ukur', { length: 511 }),
		target: varchar('target', { length: 255 }),
		satuan: varchar('satuan', { length: 255 }),
		targetTeks: varchar('target_teks', { length: 511 }),

		kodeRpjm: varchar('kode_rpjm', { length: 255 }),
		rkaGiatId: uuid('rka_giat_id').notNull(),
		sipdId: integer('sipd_id'),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		index('idx_perencanaan_rka_giat_capaian_rka_giat_id').on(table.rkaGiatId),
		foreignKey({
			name: 'fk_perencanaan_rka_giat_capaian_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_giat_capaian_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const rkaGiatHasil = pgTable(
	'dt_perencanaan_rka_giat_hasil',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		tolakUkur: varchar('tolak_ukur', { length: 511 }),
		target: doublePrecision('target'),
		satuan: varchar('satuan', { length: 255 }),
		targetTeks: varchar('target_teks', { length: 511 }),

		tolakUkurSub: varchar('tolak_ukur_sub', { length: 511 }),
		targetSub: varchar('target_sub', { length: 255 }),
		satuanSub: varchar('satuan_sub', { length: 255 }),
		targetSubTeks: varchar('target_sub_teks', { length: 511 }),

		sipdId: integer('sipd_id'),
		rkaGiatId: uuid('rka_giat_id').notNull(),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		index('idx_perencanaan_rka_giat_hasil_rka_giat_id').on(table.rkaGiatId),
		// foreignKey({
		// 	name: 'fk_perencanaan_rka_giat_hasil_rka_giat_id',
		// 	columns: [table.rkaGiatId],
		// 	foreignColumns: [rkaGiat.id]
		// })
		// 	.onDelete('cascade')
		// 	.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_giat_hasil_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_giat_hasil_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const rkaGiatOutput = pgTable(
	'dt_perencanaan_rka_giat_output',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		tolakUkur: varchar('tolak_ukur', { length: 511 }),
		target: varchar('target', { length: 255 }),
		satuan: varchar('satuan', { length: 255 }),
		targetTeks: varchar('target_teks', { length: 511 }),

		kodeRpjm: varchar('kode_rpjm', { length: 255 }),
		kodeRenstra: varchar('kode_renstra', { length: 255 }),
		sipdId: integer('sipd_id'),
		rkaGiatId: uuid('rka_giat_id').notNull(),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		index('idx_perencanaan_rka_giat_output_rka_giat_id').on(table.rkaGiatId),
		// foreignKey({
		// 	name: 'fk_perencanaan_rka_giat_output_rka_giat_id',
		// 	columns: [table.rkaGiatId],
		// 	foreignColumns: [rkaGiat.id]
		// })
		// 	.onDelete('cascade')
		// 	.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_giat_output_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_giat_output_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
