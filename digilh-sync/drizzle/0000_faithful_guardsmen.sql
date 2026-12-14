CREATE TABLE IF NOT EXISTS `config` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`key` text NOT NULL,
	`value` text NOT NULL,
	`updated_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `config_key_unique` ON `config` (`key`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_peta_bl_sub_giat` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tahun` integer,
	`id_rak_sub_giat` text NOT NULL,
	`id_jadwal` integer NOT NULL,
	`id_jadwal_peta` integer NOT NULL,
	`id_unit` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_urusan` integer NOT NULL,
	`id_bidur` integer NOT NULL,
	`id_program` integer NOT NULL,
	`id_giat` integer NOT NULL,
	`id_sub_giat` integer NOT NULL,
	`nama_sub_skpd` text NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`nilai` real NOT NULL,
	`nilai_rak` real NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_peta_bl_sub_giat_id_rak_sub_giat_unique` ON `stg_peta_bl_sub_giat` (`id_rak_sub_giat`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_peta_rak` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tahun` integer,
	`id_rak_akun` integer NOT NULL,
	`id_jadwal` integer NOT NULL,
	`id_jadwal_peta` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_akun` integer NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`rak` text NOT NULL,
	`nilai` real NOT NULL,
	`nilai_rak` real NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_peta_rak_id_jadwal_id_rak_akun_unique` ON `stg_peta_rak` (`id_jadwal`,`id_rak_akun`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_peta_skpd` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tahun` integer,
	`id_skpd` text NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_peta_skpd_id_skpd_unique` ON `stg_peta_skpd` (`id_skpd`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_peta_spj` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tahun` integer,
	`id_spj` text NOT NULL,
	`id_skpd` integer NOT NULL,
	`kode_sub_skpd` text,
	`kode_sub_giat` text,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`pagu` real NOT NULL,
	`anggaran` text NOT NULL,
	`sisa` text NOT NULL,
	`realisasi` text NOT NULL,
	`ls_gaji` text NOT NULL,
	`ls_lain` text NOT NULL,
	`up_gu_tu` text NOT NULL,
	`realisasi_total` text NOT NULL,
	`ls_gaji_total` text NOT NULL,
	`ls_selain_gaji_total` text NOT NULL,
	`up_gu_tu_total` text NOT NULL,
	`status` text NOT NULL,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_peta_spj_tahun_id_skpd_id_spj_unique` ON `stg_peta_spj` (`tahun`,`id_skpd`,`id_spj`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_akun` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`sipd_id` integer NOT NULL,
	`status` text NOT NULL,
	`nama` text NOT NULL,
	`kode` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_akun_sipd_id_unique` ON `stg_ri_akun` (`sipd_id`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_bidang_urusan` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tahun` integer NOT NULL,
	`id_bidang_urusan` integer NOT NULL,
	`status` text NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_bidang_urusan_id_bidang_urusan_unique` ON `stg_ri_bidang_urusan` (`id_bidang_urusan`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_daerah` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_daerah` text NOT NULL,
	`jenis` text NOT NULL,
	`nama` text NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_daerah_id_daerah_unique` ON `stg_ri_daerah` (`id_daerah`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_jadwal` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`jadwal_id` text,
	`jadwal_peta_id` text,
	`tahun` integer NOT NULL,
	`id_jadwal` integer NOT NULL,
	`id_jadwalPeta` integer,
	`status` text NOT NULL,
	`nama` text NOT NULL,
	`nama_jadwal_peta` text,
	`raw_json` text NOT NULL,
	`raw_json_peta` text,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_jadwal_id_jadwal_unique` ON `stg_ri_jadwal` (`id_jadwal`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_map_akun_tahun` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tahun` integer NOT NULL,
	`sipd_id` integer NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_map_akun_tahun_tahun_sipd_id_unique` ON `stg_ri_map_akun_tahun` (`tahun`,`sipd_id`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_map_sumber_dana_tahun` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tahun` integer NOT NULL,
	`id_sumber_dana` integer NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_map_sumber_dana_tahun_tahun_id_sumber_dana_unique` ON `stg_ri_map_sumber_dana_tahun` (`tahun`,`id_sumber_dana`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_giat` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tahun` integer NOT NULL,
	`id_giat` integer NOT NULL,
	`id_jadwal` integer NOT NULL,
	`id_bidur` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_program` integer NOT NULL,
	`id_bl` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`status` text NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_giat_id_bidur_id_skpd_id_sub_skpd_id_jadwal_id_giat_id_bl_unique` ON `stg_ri_rka_giat` (`id_bidur`,`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_giat`,`id_bl`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_giat_capaian` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_jadwal` integer NOT NULL,
	`tahun` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_program` integer NOT NULL,
	`id_giat` integer NOT NULL,
	`id_capaian_bl` integer NOT NULL,
	`tolak_ukur` text NOT NULL,
	`target_teks` text NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_giat_capaian_id_skpd_id_sub_skpd_id_jadwal_id_giat_id_capaian_bl_unique` ON `stg_ri_rka_giat_capaian` (`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_giat`,`id_capaian_bl`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_giat_output` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_output_giat` integer NOT NULL,
	`id_jadwal` integer NOT NULL,
	`tahun` integer NOT NULL,
	`id_daerah` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_program` integer NOT NULL,
	`id_giat` integer NOT NULL,
	`tolak_ukur` text NOT NULL,
	`target_teks` text NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_giat_output_id_skpd_id_sub_skpd_id_jadwal_id_giat_id_output_giat_unique` ON `stg_ri_rka_giat_output` (`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_giat`,`id_output_giat`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_pembiayaan` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_sub_giat` integer NOT NULL,
	`tahun` integer NOT NULL,
	`id_jadwal` integer NOT NULL,
	`id_pembiayaan` integer NOT NULL,
	`status` text NOT NULL,
	`nama` text NOT NULL,
	`total_pembiayaan` real NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_pembiayaan_id_skpd_id_sub_skpd_id_jadwal_id_pembiayaan_unique` ON `stg_ri_rka_pembiayaan` (`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_pembiayaan`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_pendapatan` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`tahun` integer NOT NULL,
	`id_jadwal` integer NOT NULL,
	`id_pendapatan` integer NOT NULL,
	`status` text NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`total_pendapatan` real NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_pendapatan_id_skpd_id_sub_skpd_id_jadwal_id_pendapatan_unique` ON `stg_ri_rka_pendapatan` (`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_pendapatan`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_sub_giat_rinci` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_sub_giat` integer NOT NULL,
	`id_sub_bl` integer NOT NULL,
	`id_rinci_sub_bl` integer NOT NULL,
	`tahun` integer NOT NULL,
	`id_bidur` integer NOT NULL,
	`id_jadwal` integer NOT NULL,
	`status` text NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`nama_skpd` text NOT NULL,
	`nama_sub_skpd` text NOT NULL,
	`nama_program` text NOT NULL,
	`nama_giat` text NOT NULL,
	`nama_sub_giat` text NOT NULL,
	`total_harga` real NOT NULL,
	`raw_murni_json` text,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_stg_ri_rinci_tahun_jadwal` ON `stg_ri_rka_sub_giat_rinci` (`tahun`,`id_jadwal`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_stg_ri_rinci_skpd` ON `stg_ri_rka_sub_giat_rinci` (`id_skpd`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_stg_ri_rinci_sub_giat` ON `stg_ri_rka_sub_giat_rinci` (`id_sub_giat`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_stg_ri_rinci_status` ON `stg_ri_rka_sub_giat_rinci` (`status`);--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_sub_giat_rinci_id_bidur_id_skpd_id_sub_skpd_id_jadwal_id_sub_giat_id_sub_bl_id_rinci_sub_bl_unique` ON `stg_ri_rka_sub_giat_rinci` (`id_bidur`,`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_sub_giat`,`id_sub_bl`,`id_rinci_sub_bl`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_skpd` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tahun` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_jadwal` integer NOT NULL,
	`status` text NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`pagu` real NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_skpd_id_skpd_id_jadwal_unique` ON `stg_ri_rka_skpd` (`id_skpd`,`id_jadwal`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_sub_giat` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_sub_giat` integer NOT NULL,
	`tahun` integer NOT NULL,
	`id_bidur` integer NOT NULL,
	`id_sub_ble` integer NOT NULL,
	`id_jadwal` integer NOT NULL,
	`kode` text NOT NULL,
	`status` text NOT NULL,
	`nama` text NOT NULL,
	`nama_skpd` text NOT NULL,
	`nama_sub_skpd` text NOT NULL,
	`pagu` real NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_sub_giat_id_bidur_id_skpd_id_sub_skpd_id_jadwal_id_sub_giat_id_sub_ble_unique` ON `stg_ri_rka_sub_giat` (`id_bidur`,`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_sub_giat`,`id_sub_ble`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_sub_giat_aktif` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_sub_giat` integer NOT NULL,
	`tahun` integer NOT NULL,
	`id_bidur` integer NOT NULL,
	`id_sub_ble` integer NOT NULL,
	`id_giat` integer,
	`id_jadwal` integer NOT NULL,
	`id_jadwal_murni` integer,
	`id_tahap` integer NOT NULL,
	`kode` text NOT NULL,
	`status` text NOT NULL,
	`nama` text NOT NULL,
	`nama_skpd` text NOT NULL,
	`nama_sub_skpd` text NOT NULL,
	`pagu` real NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_stg_ri_sga_tahun_jadwal` ON `stg_ri_rka_sub_giat_aktif` (`tahun`,`id_jadwal`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_stg_ri_sga_skpd` ON `stg_ri_rka_sub_giat_aktif` (`id_skpd`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_stg_ri_sga_status` ON `stg_ri_rka_sub_giat_aktif` (`status`);--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_sub_giat_aktif_id_bidur_id_skpd_id_sub_skpd_id_jadwal_id_sub_giat_unique` ON `stg_ri_rka_sub_giat_aktif` (`id_bidur`,`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_sub_giat`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_sub_giat_dana` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_jadwal` integer NOT NULL,
	`id_bidur` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_sub_giat` integer NOT NULL,
	`id_sub_bl` integer NOT NULL,
	`id_dana_sub_bl` integer NOT NULL,
	`id_dana` integer NOT NULL,
	`pagu` real NOT NULL,
	`nama` text NOT NULL,
	`kode` text NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_sub_giat_dana_id_jadwal_id_sub_bl_id_dana_unique` ON `stg_ri_rka_sub_giat_dana` (`id_jadwal`,`id_sub_bl`,`id_dana`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_sub_giat_ket_rinci` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_jadwal` integer NOT NULL,
	`id_bidur` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_sub_giat` integer NOT NULL,
	`id_sub_bl` integer NOT NULL,
	`id_ket_sub_bl` integer NOT NULL,
	`ket_bl_teks` text NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_sub_giat_ket_rinci_id_bidur_id_skpd_id_sub_skpd_id_jadwal_id_sub_giat_id_ket_sub_bl_unique` ON `stg_ri_rka_sub_giat_ket_rinci` (`id_bidur`,`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_sub_giat`,`id_ket_sub_bl`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_sub_giat_label` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_jadwal` integer NOT NULL,
	`id_bidur` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_sub_giat` integer NOT NULL,
	`id_sub_bl` integer NOT NULL,
	`id_label_bl` integer NOT NULL,
	`id_label_prov` integer NOT NULL,
	`id_label_kokab` integer NOT NULL,
	`id_label_pusat` integer NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_sub_giat_label_id_bidur_id_skpd_id_sub_skpd_id_jadwal_id_sub_giat_id_label_bl_unique` ON `stg_ri_rka_sub_giat_label` (`id_bidur`,`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_sub_giat`,`id_label_bl`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_sub_giat_lokasi` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_jadwal` integer NOT NULL,
	`id_bidur` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_sub_giat` integer NOT NULL,
	`id_sub_bl` integer NOT NULL,
	`id_detil_lokasi` integer NOT NULL,
	`id_kab_kota` integer NOT NULL,
	`id_camat` integer NOT NULL,
	`id_lurah` integer NOT NULL,
	`nama_kab_kota` text NOT NULL,
	`nama_camat` text,
	`nama_lurah` text,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_sub_giat_lokasi_id_bidur_id_skpd_id_sub_skpd_id_jadwal_id_sub_giat_id_detil_lokasi_unique` ON `stg_ri_rka_sub_giat_lokasi` (`id_bidur`,`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_sub_giat`,`id_detil_lokasi`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_sub_giat_output` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_jadwal` integer NOT NULL,
	`id_bidur` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_sub_giat` integer NOT NULL,
	`id_sub_bl` integer NOT NULL,
	`id_output_bl` integer NOT NULL,
	`tolak_ukur` text NOT NULL,
	`target` text NOT NULL,
	`satuan` text NOT NULL,
	`target_teks` text NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_sub_giat_output_id_bidur_id_skpd_id_sub_skpd_id_jadwal_id_sub_giat_id_output_bl_unique` ON `stg_ri_rka_sub_giat_output` (`id_bidur`,`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_sub_giat`,`id_output_bl`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_sub_giat_subs_rinci` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_jadwal` integer NOT NULL,
	`id_bidur` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_sub_giat` integer NOT NULL,
	`id_sub_bl` integer NOT NULL,
	`id_subs_sub_bl` integer NOT NULL,
	`subs_bl_teks` text NOT NULL,
	`is_paket` integer NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_sub_giat_subs_rinci_id_bidur_id_skpd_id_sub_skpd_id_jadwal_id_sub_giat_id_subs_sub_bl_unique` ON `stg_ri_rka_sub_giat_subs_rinci` (`id_bidur`,`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_sub_giat`,`id_subs_sub_bl`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_rka_sub_giat_tag` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_jadwal` integer NOT NULL,
	`id_bidur` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_sub_giat` integer NOT NULL,
	`id_sub_bl` integer NOT NULL,
	`id_label_giat` integer NOT NULL,
	`nama_label_giat` text NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_sub_giat_tag_id_bidur_id_skpd_id_sub_skpd_id_jadwal_id_sub_giat_id_label_giat_unique` ON `stg_ri_rka_sub_giat_tag` (`id_bidur`,`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_sub_giat`,`id_label_giat`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_satuan` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tahun` integer NOT NULL,
	`id_satuan` integer NOT NULL,
	`status` text NOT NULL,
	`nama` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_satuan_id_satuan_unique` ON `stg_ri_satuan` (`id_satuan`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_skpd` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tahun` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer,
	`status` text NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_skpd_id_skpd_id_sub_skpd_unique` ON `stg_ri_skpd` (`id_skpd`,`id_sub_skpd`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_standar_harga` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tahun` integer NOT NULL,
	`id_standar_harga` integer NOT NULL,
	`status` text NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`tipe` text NOT NULL,
	`harga` real NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_stg_ri_sh_tahun_tipe` ON `stg_ri_standar_harga` (`tahun`,`tipe`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `idx_stg_ri_sh_status` ON `stg_ri_standar_harga` (`status`);--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_standar_harga_tahun_id_standar_harga_tipe_unique` ON `stg_ri_standar_harga` (`tahun`,`id_standar_harga`,`tipe`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_standar_harga_akun` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_standar_harga` integer NOT NULL,
	`id_akun` integer NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_standar_harga_akun_id_standar_harga_id_akun_unique` ON `stg_ri_standar_harga_akun` (`id_standar_harga`,`id_akun`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_sumber_dana` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_sumber_dana` integer NOT NULL,
	`status` text NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_sumber_dana_id_sumber_dana_unique` ON `stg_ri_sumber_dana` (`id_sumber_dana`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `stg_ri_tahapan` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tahun` integer NOT NULL,
	`id_tahap` integer NOT NULL,
	`nama` text NOT NULL,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_tahapan_id_tahap_unique` ON `stg_ri_tahapan` (`id_tahap`);--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `sync_log` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`module` text NOT NULL,
	`source` text NOT NULL,
	`direction` text NOT NULL,
	`status` text NOT NULL,
	`total_items` integer DEFAULT 0,
	`synced_items` integer DEFAULT 0,
	`error_message` text,
	`started_at` integer,
	`finished_at` integer,
	`created_at` integer DEFAULT (unixepoch())
);
