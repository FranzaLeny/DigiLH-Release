import {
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

export const rkaPembiayaan = pgTable(
	'dt_perencanaan_rka_pembiayaan',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		tahun: integer('tahun').notNull(),
		daerahId: uuid('daerah_id').notNull(),
		akunId: uuid('akun_id').notNull(),
		uraian: varchar('uraian', { length: 511 }).notNull(),
		keterangan: varchar('keterangan', { length: 511 }),
		volume: doublePrecision('volume').notNull().default(1),
		satuan: varchar('satuan', { length: 63 }).notNull(),
		koefisien: varchar('koefisien', { length: 255 }),
		nilai: doublePrecision('nilai').notNull().default(0),
		total: doublePrecision('total').notNull().default(0),
		murni: doublePrecision('murni').notNull().default(0),
		unitId: uuid('unit_id').notNull(),
		skpdId: uuid('skpd_id').notNull(),
		rkaSkpdId: uuid('rka_skpd_id').notNull(),
		jadwalId: uuid('jadwal_id').notNull(),
		jadwalMurniId: uuid('jadwal_murni_id'),
		sipdId: integer('sipd_id'),
		sipdIdUnik: varchar('sipd_id_unik', { length: 255 }),
		sipdDaerahId: integer('sipd_daerah_id'),
		sipdUnitId: integer('sipd_unit_id'),
		sipdAkunId: integer('sipd_akun_id'),
		sipdJadwalId: integer('sipd_jadwal_id'),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		updatedBy: uuid('updated_by').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		createdBy: uuid('created_by').notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_rka_pembiayaan_daerah_id',
			columns: [table.daerahId],
			foreignColumns: [daerah.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_pembiayaan_unit_id',
			columns: [table.unitId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_pembiayaan_skpd_id',
			columns: [table.skpdId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_pembiayaan_rka_skpd_id',
			columns: [table.rkaSkpdId],
			foreignColumns: [rkaSkpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_pembiayaan_akun_id',
			columns: [table.akunId],
			foreignColumns: [akun.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_pembiayaan_jadwal_id',
			columns: [table.jadwalId],
			foreignColumns: [rkaJadwal.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
