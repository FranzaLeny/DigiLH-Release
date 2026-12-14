CREATE TABLE `stg_ri_urusan` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tahun` integer NOT NULL,
	`id_urusan` integer NOT NULL,
	`status` text NOT NULL,
	`kode` text NOT NULL,
	`nama` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX `stg_ri_urusan_id_urusan_unique` ON `stg_ri_urusan` (`id_urusan`);--> statement-breakpoint
DROP INDEX `stg_ri_rka_pembiayaan_id_skpd_id_sub_skpd_id_jadwal_id_pembiayaan_unique`;--> statement-breakpoint
ALTER TABLE `stg_ri_rka_pembiayaan` ADD `tipe_pembiayaan` text NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `stg_ri_rka_pembiayaan_id_jadwal_id_pembiayaan_unique` ON `stg_ri_rka_pembiayaan` (`id_jadwal`,`id_pembiayaan`);--> statement-breakpoint
ALTER TABLE `stg_ri_rka_pembiayaan` DROP COLUMN `id_sub_giat`;--> statement-breakpoint
DROP INDEX `stg_ri_rka_sub_giat_ket_rinci_id_bidur_id_skpd_id_sub_skpd_id_jadwal_id_sub_giat_id_ket_sub_bl_unique`;--> statement-breakpoint
CREATE UNIQUE INDEX `stg_ri_rka_sub_giat_ket_rinci_id_bidur_id_skpd_id_sub_skpd_id_sub_giat_id_ket_sub_bl_unique` ON `stg_ri_rka_sub_giat_ket_rinci` (`id_bidur`,`id_skpd`,`id_sub_skpd`,`id_sub_giat`,`id_ket_sub_bl`);--> statement-breakpoint
ALTER TABLE `stg_ri_rka_sub_giat_ket_rinci` DROP COLUMN `id_jadwal`;--> statement-breakpoint
DROP INDEX `stg_ri_rka_sub_giat_subs_rinci_id_bidur_id_skpd_id_sub_skpd_id_jadwal_id_sub_giat_id_subs_sub_bl_unique`;--> statement-breakpoint
CREATE UNIQUE INDEX `stg_ri_rka_sub_giat_subs_rinci_id_bidur_id_skpd_id_sub_skpd_id_sub_giat_id_subs_sub_bl_unique` ON `stg_ri_rka_sub_giat_subs_rinci` (`id_bidur`,`id_skpd`,`id_sub_skpd`,`id_sub_giat`,`id_subs_sub_bl`);--> statement-breakpoint
ALTER TABLE `stg_ri_rka_sub_giat_subs_rinci` DROP COLUMN `id_jadwal`;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_stg_ri_jadwal` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`jadwal_id` text,
	`jadwal_peta_id` text,
	`tahun` integer NOT NULL,
	`id_jadwal` integer NOT NULL,
	`id_jadwal_peta` integer,
	`status` text NOT NULL,
	`status_peta` text,
	`nama` text NOT NULL,
	`nama_jadwal_peta` text,
	`raw_json` text,
	`raw_json_peta` text,
	`synced_hash` text,
	`synced_hash_peta` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
INSERT INTO `__new_stg_ri_jadwal`("id", "jadwal_id", "jadwal_peta_id", "tahun", "id_jadwal", "id_jadwal_peta", "status", "status_peta", "nama", "nama_jadwal_peta", "raw_json", "raw_json_peta", "synced_hash", "synced_hash_peta", "fetched_at") SELECT "id", "jadwal_id", "jadwal_peta_id", "tahun", "id_jadwal", "id_jadwalPeta", "status", NULL, "nama", "nama_jadwal_peta", "raw_json", "raw_json_peta", "synced_hash", NULL, "fetched_at" FROM `stg_ri_jadwal`;--> statement-breakpoint
DROP TABLE `stg_ri_jadwal`;--> statement-breakpoint
ALTER TABLE `__new_stg_ri_jadwal` RENAME TO `stg_ri_jadwal`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `stg_ri_jadwal_id_jadwal_unique` ON `stg_ri_jadwal` (`id_jadwal`);--> statement-breakpoint
ALTER TABLE `stg_peta_bl_sub_giat` ADD `synced_hash` text;--> statement-breakpoint
ALTER TABLE `stg_peta_rak` ADD `synced_hash` text;--> statement-breakpoint
ALTER TABLE `stg_peta_skpd` ADD `synced_hash` text;--> statement-breakpoint
ALTER TABLE `stg_peta_spj` ADD `synced_hash` text;--> statement-breakpoint
ALTER TABLE `stg_ri_rka_sub_giat_aktif` ADD `pagu_murni` real NOT NULL;