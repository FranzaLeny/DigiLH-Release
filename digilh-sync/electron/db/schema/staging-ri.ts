import { sql } from 'drizzle-orm';
import { index, integer, real, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';

// ============================================================
// SIPD-RI MASTER DATA STAGING TABLES (PK: idXX + tahun)
// ============================================================

// 1. Tahapan Anggaran
export const stgRiTahapan = sqliteTable(
	'stg_ri_tahapan',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tahun: integer('tahun').notNull(),
		idTahap: integer('id_tahap').notNull(),
		nama: text('nama').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idTahap)]
);

// 2. Urusan
export const stgRiUrusan = sqliteTable(
	'stg_ri_urusan',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tahun: integer('tahun').notNull(),
		idUrusan: integer('id_urusan').notNull(),
		status: text('status').notNull(),
		kode: text('kode').notNull(),
		nama: text('nama').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(table) => [unique().on(table.idUrusan)]
);

// 3. Bidang Urusan
export const stgRiBidangUrusan = sqliteTable(
	'stg_ri_bidang_urusan',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tahun: integer('tahun').notNull(),
		idBidangUrusan: integer('id_bidang_urusan').notNull(),
		status: text('status').notNull(),
		kode: text('kode').notNull(),
		nama: text('nama').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(table) => [unique().on(table.idBidangUrusan)]
);

// 4. Master Akun Keuangan
export const stgRiAkun = sqliteTable(
	'stg_ri_akun',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idAkun: integer('sipd_id').notNull(),
		status: text('status').notNull(),
		nama: text('nama').notNull(),
		kode: text('kode').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idAkun)]
);

export const stgRiMapAkunTahun = sqliteTable(
	'stg_ri_map_akun_tahun',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tahun: integer('tahun').notNull(),
		idAkun: integer('sipd_id').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.tahun, t.idAkun)]
);

// 5. Sumber Dana
export const stgRiSumberDana = sqliteTable(
	'stg_ri_sumber_dana',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idDana: integer('id_sumber_dana').notNull(),
		status: text('status').notNull(),
		kode: text('kode').notNull(),
		nama: text('nama').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(table) => [unique().on(table.idDana)]
);

export const stgRiMapSumberDanaTahun = sqliteTable(
	'stg_ri_map_sumber_dana_tahun',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tahun: integer('tahun').notNull(),
		idDana: integer('id_sumber_dana').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.tahun, t.idDana)]
);

// 6. Master Satuan
export const stgRiSatuan = sqliteTable(
	'stg_ri_satuan',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tahun: integer('tahun').notNull(),
		idSatuan: integer('id_satuan').notNull(),
		status: text('status').notNull(),
		nama: text('nama').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(table) => [unique().on(table.idSatuan)]
);

// 7. Standar Harga (SSH / HSPK / ASB / SBU)
export const stgRiStandarHarga = sqliteTable(
	'stg_ri_standar_harga',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tahun: integer('tahun').notNull(),
		idHarga: integer('id_standar_harga').notNull(),
		status: text('status').notNull(),
		kode: text('kode').notNull(),
		nama: text('nama').notNull(),
		tipe: text('tipe').notNull(),
		harga: real('harga').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(table) => [
		unique().on(table.tahun, table.idHarga, table.tipe),
		index('idx_stg_ri_sh_tahun_tipe').on(table.tahun, table.tipe),
		index('idx_stg_ri_sh_status').on(table.status)
	]
);

export const stgRiStandarHargaAkun = sqliteTable(
	'stg_ri_standar_harga_akun',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idHarga: integer('id_standar_harga').notNull(),
		idAkun: integer('id_akun').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(table) => [unique().on(table.idHarga, table.idAkun)]
);

// 8. Master SKPD
export const stgRiSkpd = sqliteTable(
	'stg_ri_skpd',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tahun: integer('tahun').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd'),
		status: text('status').notNull(),
		kode: text('kode').notNull(),
		nama: text('nama').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(table) => [unique().on(table.idSkpd, table.idSubSkpd)]
);

// ============================================================
// SIPD-RI RKA DATA STAGING TABLES
// ============================================================
// 2. Jadwal Anggaran
export const stgRiJadwal = sqliteTable(
	'stg_ri_jadwal',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		jadwalId: text('jadwal_id'),
		jadwalPetaId: text('jadwal_peta_id'),
		tahun: integer('tahun').notNull(),
		idJadwal: integer('id_jadwal').notNull(),
		idJadwalPeta: integer('id_jadwal_peta'),
		status: text('status').notNull(),
		statusPeta: text('status_peta'),
		nama: text('nama').notNull(),
		namaJadwalPeta: text('nama_jadwal_peta'),
		rawJson: text('raw_json'),
		rawJsonPeta: text('raw_json_peta'),
		syncedHash: text('synced_hash'),
		syncedHashPeta: text('synced_hash_peta'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(table) => [unique().on(table.idJadwal)]
);
// 9. RKA SKPD
export const stgRiRkaSkpd = sqliteTable(
	'stg_ri_rka_skpd',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tahun: integer('tahun').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idJadwal: integer('id_jadwal').notNull(),
		status: text('status').notNull(),
		kode: text('kode').notNull(),
		nama: text('nama').notNull(),
		pagu: real('pagu').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idSkpd, t.idJadwal)]
);

// 10. RKA Kegiatan
export const stgRiRkaGiat = sqliteTable(
	'stg_ri_rka_giat',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		tahun: integer('tahun').notNull(),
		idGiat: integer('id_giat').notNull(),
		idJadwal: integer('id_jadwal').notNull(),
		idBidur: integer('id_bidur').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idProgram: integer('id_program').notNull(),
		idBl: integer('id_bl').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		status: text('status').notNull(),
		kode: text('kode').notNull(),
		nama: text('nama').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idBidur, t.idSkpd, t.idSubSkpd, t.idJadwal, t.idGiat, t.idBl)]
);

// 11. RKA Sub Kegiatan
export const stgRiRkaSubGiat = sqliteTable(
	'stg_ri_rka_sub_giat',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		idSubGiat: integer('id_sub_giat').notNull(),
		tahun: integer('tahun').notNull(),
		idBidur: integer('id_bidur').notNull(),
		idSubBl: integer('id_sub_ble').notNull(),
		idJadwal: integer('id_jadwal').notNull(),
		kode: text('kode').notNull(),
		status: text('status').notNull(),
		nama: text('nama').notNull(),
		namaSkpd: text('nama_skpd').notNull(),
		namaSubSkpd: text('nama_sub_skpd').notNull(),
		pagu: real('pagu').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idBidur, t.idSkpd, t.idSubSkpd, t.idJadwal, t.idSubGiat, t.idSubBl)]
);

export const stgRiRkaSubGiatAktif = sqliteTable(
	'stg_ri_rka_sub_giat_aktif',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		idSubGiat: integer('id_sub_giat').notNull(),
		tahun: integer('tahun').notNull(),
		idBidur: integer('id_bidur').notNull(),
		idSubBl: integer('id_sub_ble').notNull(),
		idGiat: integer('id_giat'),
		idJadwal: integer('id_jadwal').notNull(),
		idJadwalMurni: integer('id_jadwal_murni'),
		idTahap: integer('id_tahap').notNull(),
		kode: text('kode').notNull(),
		status: text('status').notNull(),
		nama: text('nama').notNull(),
		namaSkpd: text('nama_skpd').notNull(),
		namaSubSkpd: text('nama_sub_skpd').notNull(),
		pagu: real('pagu').notNull(),
		paguMurni: real('pagu_murni').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [
		unique().on(t.idBidur, t.idSkpd, t.idSubSkpd, t.idJadwal, t.idSubGiat),
		index('idx_stg_ri_sga_tahun_jadwal').on(t.tahun, t.idJadwal),
		index('idx_stg_ri_sga_skpd').on(t.idSkpd),
		index('idx_stg_ri_sga_status').on(t.status)
	]
);

// 12. RKA Rincian Belanja
export const stgRiRkaRinci = sqliteTable(
	'stg_ri_rka_sub_giat_rinci',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		idSubGiat: integer('id_sub_giat').notNull(),
		idSubBl: integer('id_sub_bl').notNull(),
		idRinciSubBl: integer('id_rinci_sub_bl').notNull(),
		tahun: integer('tahun').notNull(),
		idBidur: integer('id_bidur').notNull(),
		idJadwal: integer('id_jadwal').notNull(),
		status: text('status').notNull(),
		kode: text('kode').notNull(),
		nama: text('nama').notNull(),
		namaSkpd: text('nama_skpd').notNull(),
		namaSubSkpd: text('nama_sub_skpd').notNull(),
		namaProgram: text('nama_program').notNull(),
		namaGiat: text('nama_giat').notNull(),
		namaSubGiat: text('nama_sub_giat').notNull(),
		totalHarga: real('total_harga').notNull(),
		rawMurniJson: text('raw_murni_json'),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [
		unique().on(t.idBidur, t.idSkpd, t.idSubSkpd, t.idJadwal, t.idSubGiat, t.idSubBl, t.idRinciSubBl),
		index('idx_stg_ri_rinci_tahun_jadwal').on(t.tahun, t.idJadwal),
		index('idx_stg_ri_rinci_skpd').on(t.idSkpd),
		index('idx_stg_ri_rinci_sub_giat').on(t.idSubGiat),
		index('idx_stg_ri_rinci_status').on(t.status)
	]
);

// 13. RKA Pendapatan
export const stgRiRkaPendapatan = sqliteTable(
	'stg_ri_rka_pendapatan',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		tahun: integer('tahun').notNull(),
		idJadwal: integer('id_jadwal').notNull(),
		idPendapatan: integer('id_pendapatan').notNull(),
		status: text('status').notNull(),
		kode: text('kode').notNull(),
		nama: text('nama').notNull(),
		totalPendapatan: real('total_pendapatan').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idSkpd, t.idSubSkpd, t.idJadwal, t.idPendapatan)]
);

// 14. RKA Pembiayaan
export const stgRiRkaPembiayaan = sqliteTable(
	'stg_ri_rka_pembiayaan',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		tahun: integer('tahun').notNull(),
		idJadwal: integer('id_jadwal').notNull(),
		idPembiayaan: integer('id_pembiayaan').notNull(),
		tipePembiayaan: text('tipe_pembiayaan', { enum: ['penerimaan', 'pengeluaran'] }).notNull(),
		status: text('status').notNull(),
		nama: text('nama').notNull(),
		totalPembiayaan: real('total_pembiayaan').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idJadwal, t.idPembiayaan)]
);

// 15. RKA Sub Kegiatan Dana
export const stgRiRkaSubGiatDana = sqliteTable(
	'stg_ri_rka_sub_giat_dana',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idJadwal: integer('id_jadwal').notNull(),
		idBidur: integer('id_bidur').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		idSubGiat: integer('id_sub_giat').notNull(),
		idSubBl: integer('id_sub_bl').notNull(),
		idDanaSubBl: integer('id_dana_sub_bl').notNull(),
		idDana: integer('id_dana').notNull(),
		pagu: real('pagu').notNull(),
		nama: text('nama').notNull(),
		kode: text('kode').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [
		unique().on(
			// t.idBidur,
			// t.idSkpd,
			// t.idSubSkpd,
			t.idJadwal,
			// t.idSubGiat,
			t.idSubBl,
			t.idDana
			// t.idDanaSubBl
		)
	]
);

// 16. RKA Sub Kegiatan Label
export const stgRiRkaSubGiatLabel = sqliteTable(
	'stg_ri_rka_sub_giat_label',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idJadwal: integer('id_jadwal').notNull(),
		idBidur: integer('id_bidur').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		idSubGiat: integer('id_sub_giat').notNull(),
		idSubBl: integer('id_sub_bl').notNull(),
		idLabelBl: integer('id_label_bl').notNull(),
		idLabelProv: integer('id_label_prov').notNull(),
		idLabelKokab: integer('id_label_kokab').notNull(),
		idLabelPusat: integer('id_label_pusat').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idBidur, t.idSkpd, t.idSubSkpd, t.idJadwal, t.idSubGiat, t.idLabelBl)]
);

// 17. RKA Sub Kegiatan Lokasi
export const stgRiRkaSubGiatLokasi = sqliteTable(
	'stg_ri_rka_sub_giat_lokasi',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idJadwal: integer('id_jadwal').notNull(),
		idBidur: integer('id_bidur').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		idSubGiat: integer('id_sub_giat').notNull(),
		idSubBl: integer('id_sub_bl').notNull(),
		idDetilLokasi: integer('id_detil_lokasi').notNull(),
		idKabKota: integer('id_kab_kota').notNull(),
		idCamat: integer('id_camat').notNull(),
		idLurah: integer('id_lurah').notNull(),
		namaKabKota: text('nama_kab_kota').notNull(),
		namaCamat: text('nama_camat'),
		namaLurah: text('nama_lurah'),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idBidur, t.idSkpd, t.idSubSkpd, t.idJadwal, t.idSubGiat, t.idDetilLokasi)]
);

// 18. RKA Sub Kegiatan Output
export const stgRiRkaSubGiatOutput = sqliteTable(
	'stg_ri_rka_sub_giat_output',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idJadwal: integer('id_jadwal').notNull(),
		idBidur: integer('id_bidur').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		idSubGiat: integer('id_sub_giat').notNull(),
		idSubBl: integer('id_sub_bl').notNull(),
		idOutputBl: integer('id_output_bl').notNull(),
		tolakUkur: text('tolak_ukur').notNull(),
		target: text('target').notNull(),
		satuan: text('satuan').notNull(),
		targetTeks: text('target_teks').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idBidur, t.idSkpd, t.idSubSkpd, t.idJadwal, t.idSubGiat, t.idOutputBl)]
);

// 19. RKA Sub Kegiatan Tag
export const stgRiRkaSubGiatTag = sqliteTable(
	'stg_ri_rka_sub_giat_tag',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idJadwal: integer('id_jadwal').notNull(),
		idBidur: integer('id_bidur').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		idSubGiat: integer('id_sub_giat').notNull(),
		idSubBl: integer('id_sub_bl').notNull(),
		idLabelGiat: integer('id_label_giat').notNull(),
		namaLabelGiat: text('nama_label_giat').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idBidur, t.idSkpd, t.idSubSkpd, t.idJadwal, t.idSubGiat, t.idLabelGiat)]
);

// 20. RKA Sub Kegiatan Keterangan Rinci
export const stgRiRkaSubGiatKetRinci = sqliteTable(
	'stg_ri_rka_sub_giat_ket_rinci',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idBidur: integer('id_bidur').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		idSubGiat: integer('id_sub_giat').notNull(),
		idSubBl: integer('id_sub_bl').notNull(),
		idKetSubBl: integer('id_ket_sub_bl').notNull(),
		ketBlTeks: text('ket_bl_teks').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idBidur, t.idSkpd, t.idSubSkpd, t.idSubGiat, t.idKetSubBl)]
);

// 21. RKA Sub Kegiatan Kelompok Rinci (Subs Rinci)
export const stgRiRkaSubGiatSubsRinci = sqliteTable(
	'stg_ri_rka_sub_giat_subs_rinci',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idBidur: integer('id_bidur').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		idSubGiat: integer('id_sub_giat').notNull(),
		idSubBl: integer('id_sub_bl').notNull(),
		idSubsSubBl: integer('id_subs_sub_bl').notNull(),
		subsBlTeks: text('subs_bl_teks').notNull(),
		isPaket: integer('is_paket').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idBidur, t.idSkpd, t.idSubSkpd, t.idSubGiat, t.idSubsSubBl)]
);

// 22. RKA Kegiatan Capaian
export const stgRiRkaGiatCapaian = sqliteTable(
	'stg_ri_rka_giat_capaian',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idJadwal: integer('id_jadwal').notNull(),
		tahun: integer('tahun').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		idProgram: integer('id_program').notNull(),
		idGiat: integer('id_giat').notNull(),
		idCapaianBl: integer('id_capaian_bl').notNull(),
		tolakUkur: text('tolak_ukur').notNull(),
		targetTeks: text('target_teks').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idSkpd, t.idSubSkpd, t.idJadwal, t.idGiat, t.idCapaianBl)]
);

// 23. RKA Kegiatan Output
export const stgRiRkaGiatOutput = sqliteTable(
	'stg_ri_rka_giat_output',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idOutputGiat: integer('id_output_giat').notNull(),
		idJadwal: integer('id_jadwal').notNull(),
		tahun: integer('tahun').notNull(),
		idDaerah: integer('id_daerah').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		idProgram: integer('id_program').notNull(),
		idGiat: integer('id_giat').notNull(),
		tolakUkur: text('tolak_ukur').notNull(),
		targetTeks: text('target_teks').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idSkpd, t.idSubSkpd, t.idJadwal, t.idGiat, t.idOutputGiat)]
);

// 24. RKA Kegiatan Hasil
export const stgRiRkaGiatHasil = sqliteTable(
	'stg_ri_rka_giat_hasil',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idHasilBl: integer('id_hasil_bl').notNull(),
		idJadwal: integer('id_jadwal').notNull(),
		tahun: integer('tahun').notNull(),
		idDaerah: integer('id_daerah').notNull(),
		idSkpd: integer('id_skpd').notNull(),
		idSubSkpd: integer('id_sub_skpd').notNull(),
		idProgram: integer('id_program').notNull(),
		idGiat: integer('id_giat').notNull(),
		tolakUkur: text('tolak_ukur').notNull(),
		targetTeks: text('target_teks').notNull(),
		satuan: text('satuan'),
		target: real('target'),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idSkpd, t.idSubSkpd, t.idJadwal, t.idGiat, t.idHasilBl)]
);

export const stgRiDaerah = sqliteTable(
	'stg_ri_daerah',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		idDaerah: text('id_daerah').notNull(),
		jenis: text('jenis').notNull(),
		nama: text('nama').notNull(),
		status: text('status').notNull(),
		rawJson: text('raw_json').notNull(),
		syncedHash: text('synced_hash'),
		fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
	},
	(t) => [unique().on(t.idDaerah)]
);

// export const stgRiMapDaerahTahun = sqliteTable('stg_daerah_tahun', {
// 	id: integer('id').primaryKey({ autoIncrement: true }),
// 	idDaerah: integer('id_daerah').notNull(),
// 	tahun: integer('tahun').notNull(),
// 	status: text('status').notNull(),
// 	rawJson: text('raw_json').notNull(),
// 	synced: text('synced'),
// 	fetchedAt: integer('fetched_at').default(sql`(unixepoch())`)
// });
