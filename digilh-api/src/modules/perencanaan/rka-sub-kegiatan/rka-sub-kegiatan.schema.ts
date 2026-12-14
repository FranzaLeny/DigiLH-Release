import { sql } from 'drizzle-orm';
import {
	doublePrecision,
	foreignKey,
	index,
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
import { daerah } from '@modules/umum/daerah/daerah.schema';

const now = () => new Date();

export const rkaSubGiat = pgTable(
	'dt_perencanaan_rka_sub_giat',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),

		kodeSubGiat: varchar('kode_sub_giat', { length: 63 }).notNull(),
		namaSubGiat: varchar('nama_sub_giat', { length: 511 }).notNull(),
		outputTeks: varchar('output_teks', { length: 511 }),
		waktuAwal: integer('waktu_awal').notNull(),
		waktuAkhir: integer('waktu_akhir').notNull(),

		pagu: doublePrecision('pagu').notNull().default(0),
		paguMurni: doublePrecision('pagu_murni').notNull().default(0),
		paguIndikatif: doublePrecision('pagu_indikatif').notNull().default(0),
		paguNDepan: doublePrecision('pagu_n_depan').notNull().default(0),
		paguNLalu: doublePrecision('pagu_n_lalu').notNull().default(0),
		paguN2Depan: doublePrecision('pagu_n2_depan').notNull().default(0),
		paguN2Lalu: doublePrecision('pagu_n2_lalu').notNull().default(0),
		rkpdMurni: doublePrecision('rkpd_murni').notNull().default(0),
		rkpdPak: doublePrecision('rkpd_pak').notNull().default(0),
		kuaMurni: doublePrecision('kua_murni').notNull().default(0),
		kuaPak: doublePrecision('kua_pak').notNull().default(0),

		daerahId: uuid('daerah_id').notNull(),
		bidurId: uuid('bidur_id').notNull(),
		skpdId: uuid('skpd_id').notNull(),
		subSkpdId: uuid('sub_skpd_id').notNull(),
		programId: uuid('program_id').notNull(),
		giatId: uuid('giat_id').notNull(),
		subGiatId: uuid('sub_giat_id').notNull(),
		rkaGiatId: uuid('rka_giat_id').notNull(),
		rkaSkpdId: uuid('rka_skpd_id').notNull(),
		rkaGiatMurniId: uuid('rka_giat_murni_id'),
		rkaSubGiatMurniId: uuid('rka_sub_giat_murni_id'),
		rkaSubGiatAktifId: uuid('rka_sub_giat_aktif_id').default(UUID_GENERATOR).notNull(),
		rkaSkpdMurniId: uuid('rka_skpd_murni_id'),

		jadwalId: uuid('jadwal_id').notNull(),
		jadwalMurniId: uuid('jadwal_murni_id'),

		kunciBl: integer('kunci_bl').notNull().default(0),
		kunciBlRinci: integer('kunci_bl_rinci').notNull().default(0),

		kodeUrusan: varchar('kode_urusan', { length: 63 }).notNull(),
		namaUrusan: varchar('nama_urusan', { length: 511 }).notNull(),
		kodeBidur: varchar('kode_bidur', { length: 63 }).notNull(),
		namaBidur: varchar('nama_bidur', { length: 511 }).notNull(),
		kodeSkpd: varchar('kode_skpd', { length: 63 }).notNull(),
		namaSkpd: varchar('nama_skpd', { length: 511 }).notNull(),
		kodeSubSkpd: varchar('kode_sub_skpd', { length: 63 }),
		namaSubSkpd: varchar('nama_sub_skpd', { length: 511 }),
		kodeProgram: varchar('kode_program', { length: 63 }).notNull(),
		namaProgram: varchar('nama_program', { length: 511 }).notNull(),
		kodeGiat: varchar('kode_giat', { length: 63 }).notNull(),
		namaGiat: varchar('nama_giat', { length: 511 }).notNull(),
		kodeSbl: varchar('kode_sbl', { length: 63 }).notNull(),

		sipdDaerahId: integer('sipd_daerah_id'),
		sipdBidurId: integer('sipd_bidur_id'),
		sipdSkpdId: integer('sipd_skpd_id'),
		sipdSubSkpdId: integer('sipd_sub_skpd_id'),
		sipdProgramId: integer('sipd_program_id'),
		sipdGiatId: integer('sipd_giat_id'),
		sipdSubGiatId: integer('sipd_sub_giat_id'),
		sipdBlId: integer('sipd_bl_id'),
		sipdSubBlId: integer('sipd_sub_bl_id'),

		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		updatedBy: uuid('updated_by').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		createdBy: uuid('created_by').notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_daerah_id',
			columns: [table.daerahId],
			foreignColumns: [daerah.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_jadwal_id',
			columns: [table.jadwalId],
			foreignColumns: [rkaJadwal.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_jadwal_murni_id',
			columns: [table.jadwalMurniId],
			foreignColumns: [rkaJadwal.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),

		uniqueIndex('uq_perencanaan_rka_sub_giat_active')
			.on(table.rkaSubGiatAktifId, table.jadwalId)
			.where(sql`${table.rkaSubGiatAktifId} IS NOT NULL`),
		index('idx_perencanaan_rka_sub_giat_aktif_id').on(table.rkaSubGiatAktifId),
		index('idx_perencanaan_rka_sub_giat_rka_giat_id').on(table.rkaGiatId),
		index('idx_perencanaan_rka_sub_giat_rka_skpd_id').on(table.rkaSkpdId),
		index('idx_perencanaan_rka_sub_giat_rka_giat_murni_id').on(table.rkaGiatMurniId),
		index('idx_perencanaan_rka_sub_giat_rka_skpd_murni_id').on(table.rkaSkpdMurniId)
	]
);

export const rkaSubGiatDana = pgTable(
	'dt_perencanaan_rka_sub_giat_dana',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		pagu: doublePrecision('pagu').notNull().default(0),
		nama: varchar('nama_sumber_dana', { length: 255 }).notNull(),
		kode: varchar('kode_sumber_dana', { length: 255 }).notNull(),

		rkaSubGiatId: uuid('rka_sub_giat_id').notNull(),
		sumberDanaId: uuid('sumber_dana_id').notNull(),

		sipdId: integer('sipd_id'),
		sipdSumberDanaId: integer('sipd_sumber_dana_id'),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		index('idx_perencanaan_rka_sub_giat_dana_rka_sub_giat_id').on(table.rkaSubGiatId),
		// foreignKey({
		// 	name: 'fk_perencanaan_rka_sub_giat_dana_rka_sub_giat_id',
		// 	columns: [table.rkaSubGiatId],
		// 	foreignColumns: [rkaSubGiat.id]
		// })
		// 	.onDelete('cascade')
		// 	.onUpdate('no action'),
		index('idx_perencanaan_rka_sub_giat_dana_sumber_dana_id').on(table.sumberDanaId),
		// foreignKey({
		// 	name: 'fk_perencanaan_rka_sub_giat_dana_sumber_dana_id',
		// 	columns: [table.sumberDanaId],
		// 	foreignColumns: [sumberDana.id]
		// })
		// 	.onDelete('no action')
		// 	.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_dana_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_dana_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const rkaSubGiatLabel = pgTable(
	'dt_perencanaan_rka_sub_giat_label',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		namaLabelPusat: varchar('nama_label_pusat', { length: 511 }),
		namaLabelProv: varchar('nama_label_prov', { length: 511 }),
		namaLabelKabKota: varchar('nama_label_kab_kota', { length: 511 }),

		rkaSubGiatId: uuid('rka_sub_giat_id').notNull(),

		sipdId: integer('sipd_id'),
		sipdLabelPusatId: integer('sipd_label_pusat_id'),
		sipdLabelProvId: integer('sipd_label_prov_id'),
		sipdLabelKabKotaId: integer('sipd_label_kab_kota_id'),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_label_rka_sub_giat_id',
			columns: [table.rkaSubGiatId],
			foreignColumns: [rkaSubGiat.id]
		})
			.onDelete('cascade')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_label_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_label_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const rkaSubGiatLokasi = pgTable(
	'dt_perencanaan_rka_sub_giat_lokasi',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		namaKabKota: varchar('nama_kab_kota', { length: 255 }),
		namaCamat: varchar('nama_camat', { length: 255 }),
		namaLurah: varchar('nama_lurah', { length: 255 }),

		kabKotaId: uuid('kab_kota_id'),
		camatId: uuid('camat_id'),
		lurahId: uuid('lurah_id'),

		rkaSubGiatId: uuid('rka_sub_giat_id').notNull(),

		sipdId: integer('sipd_id'),
		sipdKabKotaId: integer('sipd_kab_kota_id'),
		sipdCamatId: integer('sipd_camat_id'),
		sipdLurahId: integer('sipd_lurah_id'),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_lokasi_rka_sub_giat_id',
			columns: [table.rkaSubGiatId],
			foreignColumns: [rkaSubGiat.id]
		})
			.onDelete('cascade')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_lokasi_kab_kota_id',
			columns: [table.kabKotaId],
			foreignColumns: [daerah.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_lokasi_camat_id',
			columns: [table.camatId],
			foreignColumns: [daerah.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_lokasi_lurah_id',
			columns: [table.lurahId],
			foreignColumns: [daerah.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_lokasi_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_lokasi_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const rkaSubGiatOutput = pgTable(
	'dt_perencanaan_rka_sub_giat_output',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		tolakUkur: varchar('tolak_ukur', { length: 511 }),
		target: varchar('target', { length: 255 }),
		satuan: varchar('satuan', { length: 63 }),
		targetTeks: varchar('target_teks', { length: 511 }),

		tolakUkurSub: varchar('tolak_ukur_sub', { length: 511 }),
		targetSub: integer('target_sub'),
		satuanSub: varchar('satuan_sub', { length: 63 }),
		targetSubTeks: varchar('target_sub_teks', { length: 511 }),

		rkaSubGiatId: uuid('rka_sub_giat_id').notNull(),
		sipdId: integer('sipd_id'),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_output_rka_sub_giat_id',
			columns: [table.rkaSubGiatId],
			foreignColumns: [rkaSubGiat.id]
		})
			.onDelete('cascade')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_output_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_output_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);

export const rkaSubGiatTag = pgTable(
	'dt_perencanaan_rka_sub_giat_tag',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		rkaSubGiatId: uuid('rka_sub_giat_id').notNull(),
		tag: varchar('tag', { length: 255 }),
		sipdId: integer('sipd_id'),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().$onUpdate(now).notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_tag_rka_sub_giat_id',
			columns: [table.rkaSubGiatId],
			foreignColumns: [rkaSubGiat.id]
		})
			.onDelete('cascade')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_tag_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_tag_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
