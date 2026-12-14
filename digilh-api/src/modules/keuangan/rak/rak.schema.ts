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
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { user } from '@modules/sistem/auth/auth.schema';

export const rak = pgTable(
	'dt_keuangan_rak',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		tahun: integer('tahun').notNull(),
		daerahId: uuid('id_daerah').notNull(),

		namaDana: varchar('nama_dana', { length: 255 }),
		kodeUrusan: varchar('kode_urusan', { length: 255 }).notNull(),
		namaUrusan: varchar('nama_urusan', { length: 255 }).notNull(),
		kodeAkun: varchar('kode_akun', { length: 127 }).notNull(),
		kodeBidangUrusan: varchar('kode_bidang_urusan', { length: 127 }).notNull(),
		kodeGiat: varchar('kode_giat', { length: 127 }).notNull(),
		kodeProgram: varchar('kode_program', { length: 127 }).notNull(),
		kodeSkpd: varchar('kode_skpd', { length: 127 }).notNull(),
		kodeSubGiat: varchar('kode_sub_giat', { length: 127 }).notNull(),
		kodeSubSkpd: varchar('kode_sub_skpd', { length: 127 }).notNull(),
		namaAkun: varchar('nama_akun', { length: 511 }).notNull(),
		namaBidangUrusan: varchar('nama_bidang_urusan', { length: 511 }).notNull(),
		namaGiat: varchar('nama_giat', { length: 511 }).notNull(),
		namaProgram: varchar('nama_program', { length: 511 }).notNull(),
		namaSkpd: varchar('nama_skpd', { length: 511 }).notNull(),
		namaSubGiat: varchar('nama_sub_giat', { length: 511 }).notNull(),
		namaSubSkpd: varchar('nama_sub_skpd', { length: 511 }).notNull(),
		nilai: doublePrecision('nilai').default(0).notNull(),
		nilaiRak: doublePrecision('nilai_rak').default(0).notNull(),
		rak: doublePrecision('rak').array().default([]).notNull(),

		skpdId: uuid('skpd_id').notNull(),
		subSkpdId: uuid('sub_skpd_id').notNull(),
		subGiatId: uuid('sub_giat_id').notNull(),
		rkaSubGiatId: uuid('rka_sub_giat_id').notNull(),
		rkaSubGiatAktifId: uuid('rka_sub_giat_aktif_id'),
		jadwalId: uuid('jadwal_anggaran_id').notNull(),
		akunId: uuid('akun_id').notNull(),
		danaId: uuid('dana_id'),

		sipdId: integer('sipd_id'),
		sipdAkunId: integer('sipd_akun_id'),
		sipdDanaId: integer('sipd_dana_id'),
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
			name: 'fk_keuangan_rak_jadwal_id',
			columns: [table.jadwalId],
			foreignColumns: [rkaJadwal.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),

		foreignKey({
			name: 'fk_keuangan_rak_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_keuangan_rak_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		uniqueIndex('uq_keuangan_rak_unique').on(table.jadwalId, table.rkaSubGiatId, table.kodeAkun)
	]
);
