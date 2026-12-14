import { sql } from 'drizzle-orm';
import {
	foreignKey,
	index,
	pgEnum,
	pgTable,
	smallint,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import { KATEGORI_SURAT } from '@core/constants/surat';
import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';

export const kategoriSuratEnum = pgEnum('kategori_surat_enum', KATEGORI_SURAT);

export const suratKlasifikasi = pgTable(
	'dt_umum_surat_klasifikasi',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		kode: varchar('kode', { length: 63 }).notNull(),
		nama: varchar('nama', { length: 255 }).notNull(),
		keterangan: varchar('keterangan', { length: 511 }),
		kodefikasi: varchar('kodefikasi', { length: 63 }),
		pertimbangan: varchar('pertimbangan', { length: 511 }),
		kategori: kategoriSuratEnum('kategori').array().notNull().default(['SURAT-KELUAR']),
		status: smallint('status').notNull().default(STATUS.DRAFT),
		parentId: uuid('parent_id'),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(table) => [
		index('idx_umum_surat_klasifikasi_search').using(
			'gin',
			sql`(coalesce(${table.nama}, '') || ' ' || coalesce(${table.kode}, '')) gin_trgm_ops`
		),
		index('idx_umum_surat_klasifikasi_kategori').using('gin', table.kategori),
		foreignKey({
			name: 'fk_umum_surat_klasifikasi_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_surat_klasifikasi_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
