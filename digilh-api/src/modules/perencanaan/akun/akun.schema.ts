import { sql } from 'drizzle-orm';
import {
	foreignKey,
	index,
	integer,
	pgTable,
	primaryKey,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';

export const akun = pgTable(
	'dt_perencanaan_akun',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		parentId: uuid('parent_id'),
		sipdId: integer('sipd_id'),
		kodeAkun: varchar('kode_akun', { length: 63 }).notNull(),
		namaAkun: varchar('nama_akun', { length: 511 }).notNull(),
		sipdDaerahId: integer('sipd_id_daerah'),
		sipdJnsDanaId: integer('sipd_id_jns_dana'),
		level: integer('level').notNull(),
		deskripsi: varchar('deskripsi', { length: 255 }),

		isBagiHasil: integer('is_bagi_hasil').default(0).notNull(),
		isBankeuKhusus: integer('is_bankeu_khusus').default(0).notNull(),
		isBankeuUmum: integer('is_bankeu_umum').default(0).notNull(),
		isBarjas: integer('is_barjas').default(0).notNull(),
		isBl: integer('is_bl').default(0).notNull(),
		isBos: integer('is_bos').default(0).notNull(),
		isBtt: integer('is_btt').default(0).notNull(),
		isBunga: integer('is_bunga').default(0).notNull(),
		isGajiAsn: integer('is_gaji_asn').default(0).notNull(),
		isHibahBrg: integer('is_hibah_brg').default(0).notNull(),
		isHibahUang: integer('is_hibah_uang').default(0).notNull(),
		isLocked: integer('is_locked').default(0).notNull(),
		isModalTanah: integer('is_modal_tanah').default(0).notNull(),
		isPembiayaan: integer('is_pembiayaan').default(0).notNull(),
		isPendapatan: integer('is_pendapatan').default(0).notNull(),
		isSosialBrg: integer('is_sosial_brg').default(0).notNull(),
		isSosialUang: integer('is_sosial_uang').default(0).notNull(),
		isSubsidi: integer('is_subsidi').default(0).notNull(),
		isTkdn: integer('is_tkdn').default(0).notNull(),

		setInput: integer('set_input').default(1).notNull(),
		setKabKota: integer('set_kab_kota').default(1).notNull(),
		setLokus: varchar('set_lokus', { length: 63 }),
		setProv: integer('set_prov').default(0).notNull(),
		setPerjadin: integer('set_perjadin').default(0).notNull(),

		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		updatedBy: uuid('updated_by').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		createdBy: uuid('created_by').notNull()
	},
	(t) => [
		index('idx_perencanaan_akun_kode_id').on(t.kodeAkun, t.id),
		index('idx_perencanaan_akun_search').using(
			'gin',
			sql`(coalesce(${t.namaAkun}, '') || ' ' || coalesce(${t.kodeAkun}, '') || ' ' || coalesce(${t.deskripsi}, '')) gin_trgm_ops`
		),
		index('idx_perencanaan_akun_level').on(t.level),
		index('idx_perencanaan_akun_is_barjas').on(t.isBarjas),
		index('idx_perencanaan_akun_is_gaji_asn').on(t.isGajiAsn),
		index('idx_perencanaan_akun_set_input').on(t.setInput),
		index('idx_perencanaan_akun_is_pendapatan').on(t.isPendapatan),
		foreignKey({
			name: 'fk_perencanaan_akun_parent_id',
			columns: [t.parentId],
			foreignColumns: [t.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_akun_updated_by',
			columns: [t.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_perencanaan_akun_created_by',
			columns: [t.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);

export const mapAkunTahun = pgTable(
	'dt_perencanaan_akun_tahun',
	{ tahun: integer('tahun').notNull(), akunId: uuid('akun_id').notNull() },
	(t) => [
		primaryKey({ columns: [t.tahun, t.akunId] }),
		index('idx_perencanaan_akun_tahun_cursor').on(t.tahun, t.akunId),
		foreignKey({
			name: 'fk_perencanaan_akun_tahun_akun_id',
			columns: [t.akunId],
			foreignColumns: [akun.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);
