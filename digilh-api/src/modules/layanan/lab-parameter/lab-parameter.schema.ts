import { sql } from 'drizzle-orm';
import {
	foreignKey,
	index,
	numeric,
	pgEnum,
	pgTable,
	smallint,
	text,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import { UUID_GENERATOR } from '@core/constants/uuid';
import { dokumenPublik } from '@modules/layanan/dokumen-publik/dokumen-publik.schema';
import { user } from '@modules/sistem/auth/auth.schema';

export const labParameter = pgTable(
	'dt_layanan_lab_parameter',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		namaParameter: varchar('nama_parameter', { length: 127 }).notNull(),
		kelompok: varchar('kelompok', { length: 63 }).notNull(),
		satuan: varchar('satuan', { length: 31 }).notNull(),
		urutan: smallint('urutan').default(0).notNull(),
		status: smallint('status').default(STATUS.ACTIVE).notNull(),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by'),
		updatedBy: uuid('updated_by')
	},
	(table) => [
		index('idx_layanan_lab_parameter_nama').using('gin', sql`${table.namaParameter} gin_trgm_ops`),
		index('idx_layanan_lab_parameter_kelompok').on(table.kelompok),
		foreignKey({
			name: 'fk_layanan_lab_parameter_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_parameter_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);

export const labMetodeParameter = pgTable(
	'dt_layanan_lab_metode_parameter',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		parameterId: uuid('parameter_id').notNull(),
		namaMetode: varchar('nama_metode', { length: 127 }).notNull(),
		biaya: numeric('biaya', { precision: 15, scale: 2 }).notNull(),
		dasarHukumBiaya: varchar('dasar_hukum_biaya', { length: 255 }),
		instruksiKerjaDokumenId: uuid('instruksi_kerja_dokumen_id'),
		keterangan: text('keterangan'),
		status: smallint('status').default(STATUS.DRAFT).notNull(),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by'),
		updatedBy: uuid('updated_by')
	},
	(table) => [
		index('idx_layanan_lab_metode_param_id').on(table.parameterId),
		foreignKey({
			name: 'fk_layanan_lab_metode_param_id',
			columns: [table.parameterId],
			foreignColumns: [labParameter.id]
		})
			.onDelete('cascade')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_metode_ik_dokumen_id',
			columns: [table.instruksiKerjaDokumenId],
			foreignColumns: [dokumenPublik.id]
		})
			.onDelete('set null')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_metode_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_metode_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);

// Berdasarkan Kepmen LH No. 115 Tahun 2003 Lampiran II
export const jenisRumusEnum = pgEnum('jenis_rumus_enum', ['do', 'linear', 'range', 'none']);

export const labBakuMutu = pgTable(
	'dt_layanan_lab_baku_mutu',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		parameterId: uuid('parameter_id').notNull(),
		nomorRegulasi: varchar('nomor_regulasi', { length: 127 }),
		bakuMutu: text('baku_mutu'),
		jenisRumus: jenisRumusEnum('jenis_rumus').default('range').notNull(),
		keterangan: text('keterangan'),
		status: smallint('status').default(STATUS.DRAFT).notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by'),
		updatedBy: uuid('updated_by')
	},
	(table) => [
		index('idx_layanan_lab_baku_mutu_parameter_id').on(table.parameterId),
		foreignKey({
			name: 'fk_layanan_lab_baku_mutu_parameter_id',
			columns: [table.parameterId],
			foreignColumns: [labParameter.id]
		})
			.onDelete('cascade')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_baku_mutu_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_baku_mutu_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);
