CREATE TABLE IF NOT EXISTS `stg_ri_rka_giat_hasil` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`id_hasil_bl` integer NOT NULL,
	`id_jadwal` integer NOT NULL,
	`tahun` integer NOT NULL,
	`id_daerah` integer NOT NULL,
	`id_skpd` integer NOT NULL,
	`id_sub_skpd` integer NOT NULL,
	`id_program` integer NOT NULL,
	`id_giat` integer NOT NULL,
	`tolak_ukur` text NOT NULL,
	`target_teks` text NOT NULL,
	`satuan` text,
	`target` real,
	`status` text NOT NULL,
	`raw_json` text NOT NULL,
	`synced_hash` text,
	`fetched_at` integer DEFAULT (unixepoch())
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `stg_ri_rka_giat_hasil_id_skpd_id_sub_skpd_id_jadwal_id_giat_id_hasil_bl_unique` ON `stg_ri_rka_giat_hasil` (`id_skpd`,`id_sub_skpd`,`id_jadwal`,`id_giat`,`id_hasil_bl`);