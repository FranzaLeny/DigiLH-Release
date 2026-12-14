import {
	bigint,
	doublePrecision,
	foreignKey,
	integer,
	pgTable,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { UUID_GENERATOR } from '@core/constants/uuid';
import { akun } from '@modules/perencanaan/akun/akun.schema';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { rkaSkpd } from '@modules/perencanaan/rka-skpd/rka-skpd.schema';
import { daerah } from '@modules/umum/daerah/daerah.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

const now = () => new Date();

export const rkaPendapatan = pgTable(
	'dt_perencanaan_rka_pendapatan',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		tahun: integer('tahun').notNull(),
		daerahId: uuid('daerah_id').notNull(),
		unitId: uuid('unit_id').notNull(),
		skpdId: uuid('skpd_id').notNull(),
		rkaSkpdId: uuid('rka_skpd_id').notNull(),
		akunId: uuid('akun_id').notNull(),
		uraian: varchar('uraian', { length: 511 }).notNull(),
		keterangan: varchar('keterangan', { length: 511 }),
		volume: doublePrecision('volume').notNull().default(1),
		satuan: varchar('satuan', { length: 63 }).notNull(),
		koefisien: varchar('koefisien', { length: 255 }).notNull(),
		nilai: bigint('nilai', { mode: 'number' }).notNull().default(0),
		total: bigint('total', { mode: 'number' }).notNull().default(0),
		volumeMurni: doublePrecision('volume_murni'),
		satuanMurni: varchar('satuan_murni', { length: 63 }),
		koefisienMurni: varchar('koefisien_murni', { length: 255 }),
		nilaiMurni: bigint('nilai_murni', { mode: 'number' }),
		totalMurni: bigint('total_murni', { mode: 'number' }),
		sipdId: integer('sipd_id'),
		jadwalId: uuid('jadwal_id').notNull(),
		jadwalMurniId: uuid('jadwal_murni_id'),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		updatedBy: uuid('updated_by').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		createdBy: uuid('created_by').notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_rka_pendapatan_daerah_id',
			columns: [table.daerahId],
			foreignColumns: [daerah.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_pendapatan_unit_id',
			columns: [table.unitId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_pendapatan_skpd_id',
			columns: [table.skpdId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_pendapatan_rka_skpd_id',
			columns: [table.rkaSkpdId],
			foreignColumns: [rkaSkpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_pendapatan_akun_id',
			columns: [table.akunId],
			foreignColumns: [akun.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_pendapatan_jadwal_id',
			columns: [table.jadwalId],
			foreignColumns: [rkaJadwal.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
