import { sql } from 'drizzle-orm';
import {
	date,
	foreignKey,
	index,
	pgTable,
	smallint,
	time,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { STATUS } from '@core/constants/status';
import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';

export const pengaduan = pgTable(
	'dt_layanan_pengaduan',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		status: smallint('status').notNull().default(STATUS.DRAFT),

		namaPelapor: varchar('nama_pelapor', { length: 63 }).notNull(),
		emailPelapor: varchar('email_pelapor', { length: 63 }).notNull(),
		teleponPelapor: varchar('telepon_pelapor', { length: 31 }).notNull(),
		noWaPelapor: varchar('no_wa_pelapor', { length: 31 }),
		alamatPelapor: varchar('alamat_pelapor', { length: 255 }).notNull(),
		desaPelapor: varchar('desa_pelapor', { length: 63 }).notNull(),
		kecamatanPelapor: varchar('kecamatan_pelapor', { length: 63 }).notNull(),
		kabupatenPelapor: varchar('kabupaten_pelapor', { length: 63 }).notNull(),
		provinsiPelapor: varchar('provinsi_pelapor', { length: 63 }).notNull(),

		namaPenerima: varchar('nama_penerima', { length: 255 }),
		jabatanPenerima: varchar('jabatan_penerima', { length: 255 }),
		nipPenerima: varchar('nip_penerima', { length: 31 }),

		sumberPencemaran: varchar('sumber_pencemaran', { length: 63 }),
		jenisKegiatan: varchar('jenis_kegiatan', { length: 255 }),
		alamatTerlapor: varchar('alamat_terlapor', { length: 255 }),
		teleponTerlapor: varchar('telepon_terlapor', { length: 31 }),
		desaPencemaran: varchar('desa_pencemaran', { length: 63 }),
		kecamatanPencemaran: varchar('kecamatan_pencemaran', { length: 63 }),
		kabupatenPencemaran: varchar('kabupaten_pencemaran', { length: 63 }),
		provinsiPencemaran: varchar('provinsi_pencemaran', { length: 63 }),

		mediaLingkungan: varchar('media_lingkungan', { length: 63 }).notNull(),
		keteranganPengaduanSebelumnya: varchar('keterangan_pengaduan_sebelumnya', { length: 511 }),

		lokasi: varchar('lokasi', { length: 255 }).notNull(),
		waktuKejadian: time('waktu_kejadian').notNull(),
		tanggalKejadian: date('tanggal_kejadian').notNull(),
		buktiKejadian: varchar('bukti_kejadian', { length: 511 }),
		dampak: varchar('dampak', { length: 511 }).notNull(),
		hubunganPelapor: varchar('hubungan_pelapor', { length: 63 }),
		latitude: varchar('latitude', { length: 31 }).notNull(),
		longitude: varchar('longitude', { length: 31 }).notNull(),

		harapanTindakan: varchar('harapan_tindakan', { length: 511 }),
		jenisTindakan: varchar('jenis_tindakan', { length: 255 }),
		waktuTindakan: time('waktu_tindakan'),
		tanggalTindakan: date('tanggal_tindakan'),
		uraianTindakan: varchar('uraian_tindakan', { length: 511 }),
		buktiTindakan: varchar('bukti_tindakan', { length: 511 }),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull(),
		createdBy: uuid('created_by'),
		updatedBy: uuid('updated_by')
	},
	(table) => [
		index('idx_layanan_pengaduan_search').using(
			'gin',
			sql`(coalesce(${table.namaPelapor}, '') || ' ' || coalesce(${table.alamatPelapor}, '')) gin_trgm_ops`
		),
		foreignKey({
			name: 'fk_layanan_pengaduan_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade'),
		foreignKey({
			name: 'fk_layanan_pengaduan_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('cascade')
	]
);
