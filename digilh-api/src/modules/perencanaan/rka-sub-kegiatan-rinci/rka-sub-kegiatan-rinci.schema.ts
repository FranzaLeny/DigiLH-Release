import {
	doublePrecision,
	foreignKey,
	index,
	integer,
	pgEnum,
	pgTable,
	smallint,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';
import { JENIS_BL_VALUES } from '@/core/constants/belanja';

import { akun } from '../akun/akun.schema';
import { rkaSubGiat, rkaSubGiatDana } from '../rka-sub-kegiatan/rka-sub-kegiatan.schema';
import { rkaSubGiatRinciKel } from '../rka-sub-kegiatan-rinci-kel/rka-sub-kegiatan-rinci-kel.schema';
import { rkaSubGiatRinciKet } from '../rka-sub-kegiatan-rinci-ket/rka-sub-kegiatan-rinci-ket.schema';

export const jenisBlEnum = pgEnum('jenis_bl_enum', JENIS_BL_VALUES);

export const rkaSubGiatRinci = pgTable(
	'dt_perencanaan_rka_sub_giat_rinci',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),

		jenisBl: jenisBlEnum('jenis_bl').notNull(),
		kodeAkun: varchar('kode_akun', { length: 63 }).notNull(),
		isLokusAkun: integer('is_lokus_akun'),
		lokusAkunTeks: varchar('lokus_akun_teks', { length: 511 }),

		kuaMurni: varchar('kua_murni', { length: 255 }),
		kuaPak: varchar('kua_pak', { length: 255 }),

		standarHargaId: uuid('standar_harga_id'),
		kodeStandarHarga: varchar('kode_standar_harga', { length: 63 }),
		namaStandarHarga: varchar('nama_standar_harga', { length: 511 }),
		namaStandarNfs: varchar('nama_standar_nfs', { length: 511 }),
		namaJenisUsul: varchar('nama_jenis_usul', { length: 511 }),
		namaUsulan: varchar('nama_usulan', { length: 511 }),

		koefisien: varchar('koefisien', { length: 255 }),
		koefisienMurni: varchar('koefisien_murni', { length: 255 }),

		spek: varchar('spek', { length: 511 }),
		sat1: varchar('sat_1', { length: 63 }),
		sat2: varchar('sat_2', { length: 63 }),
		sat3: varchar('sat_3', { length: 63 }),
		sat4: varchar('sat_4', { length: 63 }),

		vol1: doublePrecision('vol_1'),
		vol2: doublePrecision('vol_2'),
		vol3: doublePrecision('vol_3'),
		vol4: doublePrecision('vol_4'),
		volume: doublePrecision('volume'),
		volumeMurni: doublePrecision('volume_murni'),

		hargaSatuan: doublePrecision('harga_satuan').notNull().default(0),
		hargaSatuanMurni: doublePrecision('harga_satuan_murni').notNull().default(0),
		pajak: doublePrecision('pajak').default(0),
		pajakMurni: doublePrecision('pajak_murni').default(0),
		totalHarga: doublePrecision('total_harga').default(0),
		totalHargaMurni: doublePrecision('total_harga_murni').default(0),

		setSisaKontrak: smallint('set_sisa_kontrak').notNull().default(0),
		sshLocked: smallint('ssh_locked').notNull().default(0),

		akunId: uuid('akun_id'),
		rkaSubGiatId: uuid('rka_sub_giat_id').notNull(),
		kelompokId: uuid('kelompok_id'),
		keteranganId: uuid('keterangan_id'),
		rkaSubGiatDanaId: uuid('rka_sub_giat_dana_id'),

		sipdId: integer('sipd_id'),
		sipdUnikId: varchar('sipd_unik_id', { length: 63 }),
		sipdAkunId: integer('sipd_akun_id'),
		sipdDanaId: integer('sipd_dana_id'),
		sipdStandarHargaId: integer('sipd_standar_harga_id'),
		sipdBltId: integer('sipd_blt_id'),
		sipdJenisUsulId: integer('sipd_jenis_usul_id'),
		sipdStandarNfsId: integer('sipd_standar_nfs_id'),
		sipdUsulanId: integer('sipd_usulan_id'),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		index('idx_perencanaan_rka_sub_giat_rinci_rka_sub_giat_id').on(table.rkaSubGiatId),
		index('idx_perencanaan_rka_sub_giat_rinci_kelompok_id').on(table.kelompokId),
		index('idx_perencanaan_rka_sub_giat_rinci_keterangan_id').on(table.keteranganId),
		index('idx_perencanaan_rka_sub_giat_rinci_rka_sub_giat_dana_id').on(table.rkaSubGiatDanaId),
		index('idx_perencanaan_rka_sub_giat_rinci_akun_id').on(table.akunId),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_rinci_rka_sub_giat_id',
			columns: [table.rkaSubGiatId],
			foreignColumns: [rkaSubGiat.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_rinci_kelompok_id',
			columns: [table.kelompokId],
			foreignColumns: [rkaSubGiatRinciKel.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_rinci_keterangan_id',
			columns: [table.keteranganId],
			foreignColumns: [rkaSubGiatRinciKet.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_rinci_rka_sub_giat_dana_id',
			columns: [table.rkaSubGiatDanaId],
			foreignColumns: [rkaSubGiatDana.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_rinci_akun_id',
			columns: [table.akunId],
			foreignColumns: [akun.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_rinci_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_rka_sub_giat_rinci_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);
