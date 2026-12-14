import { sql } from 'drizzle-orm';
import {
	date,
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
import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';
import { pangkatGolongan } from '@modules/umum/pangkat-golongan/pangkat-golongan.schema';
import { skpd } from '@modules/umum/skpd/skpd.schema';

export const jenisKelaminEnum = pgEnum('jenis_kelamin_enum', ['L', 'P']);

export const jenisPegawaiEnum = pgEnum('jenis_pegawai_enum', ['PNS', 'PPPK', 'NON_ASN']);

export const pegawai = pgTable(
	'dt_umum_pegawai',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		instansi: varchar('instansi', { length: 255 }).notNull(),
		jenisPegawai: jenisPegawaiEnum('jenis_pegawai').notNull(),
		jenisKelamin: jenisKelaminEnum('jenis_kelamin').notNull(),
		nama: varchar('nama', { length: 63 }).notNull(),
		namaTanpaGelar: varchar('nama_tanpa_gelar', { length: 63 }).notNull(),
		nip: varchar('nip', { length: 31 }).unique(),
		gelarBelakang: varchar('gelar_belakang', { length: 31 }),
		gelarDepan: varchar('gelar_depan', { length: 31 }),
		nik: varchar('nik', { length: 31 }),
		alamat: varchar('alamat', { length: 255 }),
		jabatan: varchar('jabatan', { length: 127 }),
		kodePangkatGolongan: varchar('kode_pangkat_golongan', { length: 15 }),
		eselon: smallint('eselon'),
		isAsn: smallint('is_asn').default(1).notNull(),
		tempatLahir: varchar('tempat_lahir', { length: 63 }),
		tanggalLahir: date('tanggal_lahir'),
		tanggalAsn: date('tanggal_asn'),
		skpdId: uuid('skpd_id').notNull(),
		namaSkpd: varchar('nama_skpd', { length: 255 }).notNull(),
		status: smallint('status').notNull().default(STATUS.DRAFT),
		isTtd: smallint('is_ttd').notNull().default(0),

		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.notNull()
			.defaultNow()
			.$onUpdate(() => new Date()),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},
	(table) => [
		index('idx_umum_pegawai_search').using(
			'gin',
			sql`(coalesce(${table.nama}, '') || ' ' || coalesce(${table.jabatan}, '')) gin_trgm_ops`
		),
		foreignKey({
			name: 'fk_umum_pegawai_kode_pangkat_golongan',
			columns: [table.kodePangkatGolongan],
			foreignColumns: [pangkatGolongan.kode]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_pegawai_skpd_id',
			columns: [table.skpdId],
			foreignColumns: [skpd.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_pegawai_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_pegawai_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
