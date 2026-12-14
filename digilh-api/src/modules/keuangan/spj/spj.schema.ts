import {
	doublePrecision,
	foreignKey,
	integer,
	pgTable,
	timestamp,
	uniqueIndex,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';

export const spj = pgTable(
	'dt_keuangan_spj',
	{
		// Field Lama yang dipertahankan
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		skpdId: uuid('id_skpd').notNull(),
		tahun: integer('tahun').notNull(),
		uraian: varchar('uraian', { length: 511 }).notNull(),
		kode: varchar('kode', { length: 127 }),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull(),

		// Field Baru
		kodeUrut: varchar('kode_urut', { length: 255 }).notNull(),
		kodeSubSkpd: varchar('kode_sub_skpd', { length: 127 }),
		kodeSubGiat: varchar('kode_sub_giat', { length: 127 }),
		pagu: doublePrecision('pagu').notNull(),

		anggaran: doublePrecision('anggaran').array().notNull(),
		sisa: doublePrecision('sisa').array().notNull(),
		realisasi: doublePrecision('realisasi').array().notNull(),
		lsGaji: doublePrecision('ls_gaji_bln_ini').array().notNull(),
		lsLain: doublePrecision('ls_selain_gaji_bln_ini').array().notNull(),
		upGuTu: doublePrecision('up_gu_tu').array().notNull(),
		// Kolom Snapshot Tracking
		realisasiTotal: doublePrecision('realisasi_total').array().notNull(),
		lsGajiTotal: doublePrecision('ls_gaji_total').array().notNull(),
		lsLainTotal: doublePrecision('ls_selain_gaji_total').array().notNull(),
		upGuTuTotal: doublePrecision('up_gu_tu_total').array().notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_keuangan_spj_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_keuangan_spj_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		uniqueIndex('uq_keuangan_spj_unique').on(table.tahun, table.skpdId, table.kodeUrut)
	]
);
