import {
	decimal,
	foreignKey,
	index,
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
import { user } from '@modules/sistem/auth/auth.schema';

export const kinerja = pgTable(
	'dt_layanan_kinerja',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		kode: varchar('kode', { length: 63 }).notNull(),
		judul: varchar('judul', { length: 127 }).notNull(),
		deskripsi: text('deskripsi').notNull(),
		nilai: varchar('nilai', { length: 63 }).notNull(),
		nilaiNumerik: decimal('nilai_numerik', { precision: 10, scale: 2 }),
		satuan: varchar('satuan', { length: 31 }).notNull(),
		statusLabel: varchar('status_label', { length: 63 }).notNull(),
		statusColor: varchar('status_color', { length: 31 }).default('emerald').notNull(),
		targetNilai: varchar('target_nilai', { length: 63 }),
		periode: varchar('periode', { length: 127 }).notNull(),
		sumberData: varchar('sumber_data', { length: 255 }).default(
			'Bidang Pengendalian & Laboratorium DLH'
		),
		urutan: smallint('urutan').default(0).notNull(),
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
		uniqueIndex('idx_layanan_kinerja_kode').on(table.kode),
		index('idx_layanan_kinerja_landing').on(table.status, table.urutan),
		foreignKey({
			name: 'fk_layanan_kinerja_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_kinerja_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('set null')
			.onUpdate('cascade')
	]
);
