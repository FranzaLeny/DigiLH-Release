import { sql } from 'drizzle-orm';
import { integer, real, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';

// export const stgPetaJadwal = sqliteTable(
// 	'stg_peta_jadwal',
// 	{
// 		id: integer('id').primaryKey({ autoIncrement: true }),
// 		tahun: integer('tahun'),
// 		idJadwal: integer('id_jadwal').notNull(),
// 		idJadwalPeta: integer('id_jadwal_peta').notNull(),
// 		nama: text('nama').notNull(),
// 		status: text('status').notNull(),
// 		rawJson: text('raw_json').notNull(),
// 		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
// 	},
// 	(table) => [unique().on(table.idJadwal)]
// );

export const stgPetaSkpd = sqliteTable(
	'stg_peta_skpd',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tahun: integer('tahun'),
		idSkpd: text('id_skpd').notNull(),
		kode: text('kode').notNull(),
		nama: text('nama').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(table) => [unique().on(table.idSkpd)]
);

export const stgPetaBlSubGiat = sqliteTable(
	'stg_peta_bl_sub_giat',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tahun: integer('tahun'),
		// idBidur: integer('id_bidur').notNull(),
		idRakSubGiat: text('id_rak_sub_giat').notNull(),
		idJadwal: integer('id_jadwal').notNull(),
		idJadwalPeta: integer('id_jadwal_peta').notNull(),
		idUnit: integer('id_unit').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		idUrusan: integer('id_urusan').notNull(),
		idBidur: integer('id_bidur').notNull(),
		idProgram: integer('id_program').notNull(),
		idGiat: integer('id_giat').notNull(),
		idSubGiat: integer('id_sub_giat').notNull(),
		namaSubSkpd: text('nama_sub_skpd').notNull(),
		kode: text('kode').notNull(),
		nama: text('nama').notNull(),
		nilai: real('nilai').notNull(),
		nilaiRak: real('nilai_rak').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(table) => [unique().on(table.idRakSubGiat)]
);

export const stgPetaRak = sqliteTable(
	'stg_peta_rak',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tahun: integer('tahun'),
		idRakAkun: integer('id_rak_akun').notNull(),
		idJadwal: integer('id_jadwal').notNull(),
		idJadwalPeta: integer('id_jadwal_peta').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idAkun: integer('id_akun').notNull(),
		kode: text('kode').notNull(),
		nama: text('nama').notNull(),
		rak: text('rak').notNull(),
		nilai: real('nilai').notNull(),
		nilaiRak: real('nilai_rak').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(table) => [unique().on(table.idJadwal, table.idRakAkun)]
);

export const stgPetaSpj = sqliteTable(
	'stg_peta_spj',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tahun: integer('tahun'),
		idSpj: text('id_spj').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		kodeSubSkpd: text('kode_sub_skpd'),
		kodeSubGiat: text('kode_sub_giat'),
		kode: text('kode').notNull(),
		nama: text('nama').notNull(),
		pagu: real('pagu').notNull(),

		anggaran: text('anggaran').notNull(),
		sisa: text('sisa').notNull(),

		realisasi: text('realisasi').notNull(),
		lsGaji: text('ls_gaji').notNull(),
		lsLain: text('ls_lain').notNull(),
		upGuTu: text('up_gu_tu').notNull(),

		realisasiTotal: text('realisasi_total').notNull(),
		lsGajiTotal: text('ls_gaji_total').notNull(),
		lsLainTotal: text('ls_selain_gaji_total').notNull(),
		upGuTuTotal: text('up_gu_tu_total').notNull(),

		status: text('status').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.tahun, t.idSkpd, t.idSpj)]
);
