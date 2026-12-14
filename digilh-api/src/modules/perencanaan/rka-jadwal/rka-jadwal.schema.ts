import { sql } from 'drizzle-orm';
import {
	foreignKey,
	integer,
	pgTable,
	timestamp,
	uniqueIndex,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import { UUID_GENERATOR } from '@core/constants/uuid';
import { tahapan } from '@modules/perencanaan/tahapan/tahapan.schema';
import { user } from '@modules/sistem/auth/auth.schema';

export const rkaJadwal = pgTable(
	'dt_perencanaan_rka_jadwal',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		tahun: integer('tahun').notNull(),
		isPerubahan: integer('is_perubahan').notNull(),
		isSipd: integer('is_sipd').notNull().default(0),
		jadwalPenatausahaanId: uuid('jadwal_penatausahaan_id'),
		geserKhusus: integer('geser_khusus').notNull(),
		namaSubTahap: varchar('nama_sub_tahap', { length: 255 }).notNull(),
		namaTahap: varchar('nama_tahap', { length: 255 }),
		tahapId: uuid('tahap_id').notNull(),

		waktuMulai: timestamp('waktu_mulai', { withTimezone: true }).notNull(),
		waktuSelesai: timestamp('waktu_selesai', { withTimezone: true }).notNull(),

		sipdId: integer('sipd_id'),
		sipdJadwalPenatausahaanId: integer('sipd_jadwal_penatausahaan_id'),
		sipdJadwalPenatausahaan: varchar('sipd_jadwal_penatausahaan', { length: 255 }),
		status: integer('status').notNull().default(STATUS.DRAFT),

		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		updatedBy: uuid('updated_by').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		createdBy: uuid('created_by').notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_rka_jadwal_tahap_id',
			columns: [table.tahapId],
			foreignColumns: [tahapan.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_jadwal_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_jadwal_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		uniqueIndex('uq_perencanaan_rka_jadwal_active_per_tahun')
			.on(table.tahun, table.isSipd)
			.where(sql`${table.status} = ${sql.raw(String(STATUS.ACTIVE))}`)
	]
);
