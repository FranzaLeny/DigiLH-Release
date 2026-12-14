import {
	doublePrecision,
	foreignKey,
	integer,
	pgTable,
	timestamp,
	unique,
	uniqueIndex,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { UUID_GENERATOR } from '@core/constants/uuid';
import { rkaJadwal } from '@modules/perencanaan/rka-jadwal/rka-jadwal.schema';
import { tapd } from '@modules/perencanaan/tapd/tapd.schema';
import { daerah } from '@modules/umum/daerah/daerah.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

const now = () => new Date();

export const rkaSkpd = pgTable(
	'dt_perencanaan_rka_skpd',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		tahun: integer('tahun').notNull(),
		daerahId: uuid('daerah_id').notNull(),
		skpdId: uuid('skpd_id').notNull(),
		unitId: uuid('unit_id').notNull(),
		tapdId: uuid('tapd_id'),
		batasanPagu: doublePrecision('batasan_pagu_skpd').notNull().default(0),
		paguMurni: doublePrecision('pagu_validasi_murni'),
		pagu: doublePrecision('pagu_validasi'),
		jadwalId: uuid('jadwal_id').notNull(),
		jadwalMurniId: uuid('jadwal_murni_id'),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		updatedBy: uuid('updated_by').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		createdBy: uuid('created_by').notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_rka_skpd_daerah_id',
			columns: [table.daerahId],
			foreignColumns: [daerah.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_skpd_tapd_id',
			columns: [table.tapdId],
			foreignColumns: [tapd.id]
		})
			.onDelete('set null')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_skpd_skpd_id',
			columns: [table.skpdId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),

		foreignKey({
			name: 'fk_perencanaan_rka_skpd_jadwal_id',
			columns: [table.jadwalId],
			foreignColumns: [rkaJadwal.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		unique('uq_prnc_rka_skpd_id_skpd_id').on(table.id, table.skpdId)
	]
);

export const rkaSkpdKepala = pgTable(
	'dt_perencanaan_rka_skpd_kepala',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		rkaSkpdId: uuid('rka_skpd_id').notNull(),
		skpdId: uuid('skpd_id'),
		subSkpdId: uuid('sub_skpd_id'),
		kepalaSkpdPegawaiId: uuid('kepala_skpd_pegawai_id'),
		jabatanKepalaSkpd: varchar('jabatan_kepala_skpd', { length: 127 }).notNull(),
		namaKepalaSkpd: varchar('nama_kepala_skpd', { length: 127 }).notNull(),
		nipKepalaSkpd: varchar('nip_kepala_skpd', { length: 63 }).notNull(),
		pangkatKepalaSkpd: varchar('pangkat_kepala_skpd', { length: 127 })
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_rka_skpd_kepala_rka_skpd_id',
			columns: [table.rkaSkpdId],
			foreignColumns: [rkaSkpd.id]
		})
			.onDelete('cascade')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_skpd_skpd_id',
			columns: [table.skpdId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_skpd_sub_skpd_id',
			columns: [table.subSkpdId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		uniqueIndex('idx_prnc_rka_skpd_kepala_rka_skpd').on(table.rkaSkpdId, table.skpdId),
		uniqueIndex('idx_prnc_rka_skpd_kepala_rka_sub').on(table.rkaSkpdId, table.subSkpdId)
	]
);
