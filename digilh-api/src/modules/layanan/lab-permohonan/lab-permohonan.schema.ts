import {
	date,
	foreignKey,
	index,
	integer,
	numeric,
	pgTable,
	smallint,
	text,
	timestamp,
	uniqueIndex,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import { UUID_GENERATOR } from '@core/constants/uuid';
import {
	labMetodeParameter,
	labParameter
} from '@modules/layanan/lab-parameter/lab-parameter.schema';
import { labTitikPantau } from '@modules/layanan/lab-titik-pantau/lab-titik-pantau.schema';
import { user } from '@modules/sistem/auth/auth.schema';

export const labPermohonan = pgTable(
	'dt_layanan_lab_permohonan',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		nomorUrut: integer('nomor').notNull(),
		jenis: varchar('jenis', { length: 31 }).notNull(),
		tahun: integer('tahun').notNull(),
		tanggal: date('tanggal').notNull(),
		namaPemohon: varchar('nama_pemohon', { length: 127 }).notNull(),
		kontakPemohon: varchar('kontak_pemohon', { length: 63 }).notNull(),
		alamatPemohon: varchar('alamat_pemohon', { length: 255 }),
		titikPantauId: uuid('titik_pantau_id'),
		namaLokasi: varchar('nama_lokasi', { length: 127 }).notNull(),
		alamatLokasi: varchar('lokasi_alamat', { length: 255 }).notNull(),
		latitude: numeric('latitude', { precision: 12, scale: 8 }),
		longitude: numeric('longitude', { precision: 12, scale: 8 }),
		totalBiaya: numeric('total_biaya', { precision: 15, scale: 2 }).default('0').notNull(),
		catatan: text('catatan'),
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
		uniqueIndex('idx_layanan_lab_permohonan_nomor_permohonan').on(table.tahun, table.nomorUrut),
		index('idx_layanan_lab_permohonan_jenis_pemohon').on(table.jenis),

		foreignKey({
			name: 'fk_layanan_lab_permohonan_titik_pantau_id',
			columns: [table.titikPantauId],
			foreignColumns: [labTitikPantau.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_permohonan_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_permohonan_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);

export const labPermohonanParameter = pgTable(
	'dt_layanan_lab_permohonan_parameter',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		permohonanId: uuid('permohonan_id').notNull(),
		parameterId: uuid('parameter_id').notNull(),
		metodeId: uuid('metode_id').notNull(),
		namaParameter: varchar('nama_parameter', { length: 127 }).notNull(),
		satuan: varchar('satuan', { length: 31 }).notNull(),
		metode: varchar('metode', { length: 127 }).notNull(),
		biaya: numeric('biaya', { precision: 15, scale: 2 }).notNull(),
		dasarHukumBiaya: varchar('dasar_hukum_biaya', { length: 255 }),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by'),
		updatedBy: uuid('updated_by')
	},
	(table) => [
		index('idx_layanan_lab_permohonan_parameter_permohonan_id').on(table.permohonanId),
		foreignKey({
			name: 'fk_layanan_lab_permohonan_parameter_permohonan_id',
			columns: [table.permohonanId],
			foreignColumns: [labPermohonan.id]
		})
			.onDelete('cascade')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_permohonan_parameter_parameter_id',
			columns: [table.parameterId],
			foreignColumns: [labParameter.id]
		})
			.onDelete('restrict')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_permohonan_parameter_metode_id',
			columns: [table.metodeId],
			foreignColumns: [labMetodeParameter.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_permohonan_parameter_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_lab_permohonan_parameter_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);
