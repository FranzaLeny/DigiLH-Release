import {
	doublePrecision,
	foreignKey,
	integer,
	pgTable,
	primaryKey,
	smallint,
	timestamp,
	uniqueIndex,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { akun } from '@modules/perencanaan/akun/akun.schema';
import { user } from '@modules/sistem/auth/auth.schema';
import { STATUS } from '@/core/constants/status';
import { UUID_GENERATOR } from '@/core/constants/uuid';

export const standarHarga = pgTable(
	'dt_perencanaan_standar_harga',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		harga: doublePrecision('harga').notNull().default(0),

		kelompok: integer('kelompok').notNull(),
		kodeKelStandarHarga: varchar('kode_kel_standar_harga', { length: 63 }).notNull(),
		kodeStandarHarga: varchar('kode_standar_harga', { length: 63 }).notNull(),
		namaKelStandarHarga: varchar('nama_kel_standar_harga', { length: 511 }).notNull(),
		namaStandarHarga: varchar('nama_standar_harga', { length: 511 }).notNull(),
		nilaiTkdn: doublePrecision('nilai_tkdn').notNull().default(0),
		satuan: varchar('satuan', { length: 63 }).notNull(),
		tahun: integer('tahun').notNull(),
		tipeStandarHarga: varchar('tipe_standar_harga', { length: 31 }).notNull(),
		status: smallint('status').notNull().default(STATUS.DRAFT),
		isPdn: smallint('is_pdn').notNull().default(1),
		isSipd: smallint('is_sipd').notNull().default(0),
		spek: varchar('spek', { length: 511 }),
		sipdId: integer('sipd_id'),
		sipdDaerahId: integer('sipd_daerah_id'),
		sipdKelStandarHargaId: integer('sipd_kel_standar_harga_id'),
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
			name: 'fk_perencanaan_standar_harga_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_standar_harga_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		uniqueIndex('uq_perencanaan_standar_harga_sipd_id').on(table.sipdId)
	]
);

export const mapStandarHargaAkun = pgTable(
	'dt_perencanaan_standar_harga_akun',
	{ standarHargaId: uuid('standar_harga_id').notNull(), akunId: uuid('akun_id').notNull() },
	(table) => [
		primaryKey({ columns: [table.standarHargaId, table.akunId] }),
		foreignKey({
			name: 'fk_perencanaan_standar_harga_akun_standar_harga_id',
			columns: [table.standarHargaId],
			foreignColumns: [standarHarga.id]
		})
			.onDelete('cascade')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_standar_harga_akun_akun_id',
			columns: [table.akunId],
			foreignColumns: [akun.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);
