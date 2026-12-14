CREATE TYPE "public"."jenis_rumus_enum" AS ENUM('do', 'linear', 'range', 'none');--> statement-breakpoint
CREATE TYPE "public"."jenis_bl_enum" AS ENUM('BTL-GAJI', 'BARJAS-MODAL', 'BUNGA', 'SUBSIDI', 'HIBAH-BRG', 'HIBAH', 'BANSOS-BRG', 'BANSOS', 'BAGI-HASIL', 'BANKEU', 'BANKEU-KHUSUS', 'BTT', 'BOS', 'BLUD', 'TANAH');--> statement-breakpoint
CREATE TYPE "public"."kategori_surat_enum" AS ENUM('SURAT-KELUAR', 'SURAT-MASUK', 'SPD', 'SPT', 'SURAT-KEPUTUSAN', 'LHU');--> statement-breakpoint
CREATE TYPE "public"."jenis_kelamin_enum" AS ENUM('L', 'P');--> statement-breakpoint
CREATE TYPE "public"."jenis_pegawai_enum" AS ENUM('PNS', 'PPPK', 'NON_ASN');--> statement-breakpoint
CREATE TYPE "public"."penomoran_kategori_enum" AS ENUM('SURAT-KELUAR', 'SURAT-MASUK', 'SPD', 'SPT', 'SURAT-KEPUTUSAN', 'LHU');--> statement-breakpoint
CREATE TYPE "public"."tipe_presensi_absen_enum" AS ENUM('cuti', 'sakit', 'tugas');--> statement-breakpoint
CREATE TABLE "dt_keuangan_dpa_register" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"sipd_jadwal_id" integer,
	"sipd_daerah_id" integer,
	"sipd_skpd_id" integer,
	"jadwal_id" uuid NOT NULL,
	"skpd_id" uuid NOT NULL,
	"daerah_id" uuid NOT NULL,
	"nomor_dpa" varchar(255) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_keuangan_rak_skpd" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"daerah_id" uuid NOT NULL,
	"skpd_id" uuid NOT NULL,
	"jadwal_anggaran_id" uuid NOT NULL,
	"kode_skpd" varchar(127) NOT NULL,
	"nama_skpd" varchar(511) NOT NULL,
	"nilai" bigint NOT NULL,
	"nilai_rak" bigint NOT NULL,
	"status" integer NOT NULL,
	"tahun" integer NOT NULL,
	"sipd_jadwal_id" integer,
	"sipd_daerah_id" integer,
	"sipd_skpd_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_keuangan_rak" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"tahun" integer NOT NULL,
	"id_daerah" uuid NOT NULL,
	"nama_dana" varchar(255),
	"kode_urusan" varchar(255) NOT NULL,
	"nama_urusan" varchar(255) NOT NULL,
	"kode_akun" varchar(127) NOT NULL,
	"kode_bidang_urusan" varchar(127) NOT NULL,
	"kode_giat" varchar(127) NOT NULL,
	"kode_program" varchar(127) NOT NULL,
	"kode_skpd" varchar(127) NOT NULL,
	"kode_sub_giat" varchar(127) NOT NULL,
	"kode_sub_skpd" varchar(127) NOT NULL,
	"nama_akun" varchar(511) NOT NULL,
	"nama_bidang_urusan" varchar(511) NOT NULL,
	"nama_giat" varchar(511) NOT NULL,
	"nama_program" varchar(511) NOT NULL,
	"nama_skpd" varchar(511) NOT NULL,
	"nama_sub_giat" varchar(511) NOT NULL,
	"nama_sub_skpd" varchar(511) NOT NULL,
	"nilai" double precision DEFAULT 0 NOT NULL,
	"nilai_rak" double precision DEFAULT 0 NOT NULL,
	"rak" double precision[] DEFAULT '{}' NOT NULL,
	"skpd_id" uuid NOT NULL,
	"sub_skpd_id" uuid NOT NULL,
	"sub_giat_id" uuid NOT NULL,
	"rka_sub_giat_id" uuid NOT NULL,
	"rka_sub_giat_aktif_id" uuid,
	"jadwal_anggaran_id" uuid NOT NULL,
	"akun_id" uuid NOT NULL,
	"dana_id" uuid,
	"sipd_id" integer,
	"sipd_akun_id" integer,
	"sipd_dana_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_keuangan_spj" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"id_skpd" uuid NOT NULL,
	"tahun" integer NOT NULL,
	"uraian" varchar(511) NOT NULL,
	"kode" varchar(127),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL,
	"kode_urut" varchar(255) NOT NULL,
	"kode_sub_skpd" varchar(127),
	"kode_sub_giat" varchar(127),
	"pagu" double precision NOT NULL,
	"anggaran" double precision[] NOT NULL,
	"sisa" double precision[] NOT NULL,
	"realisasi" double precision[] NOT NULL,
	"ls_gaji_bln_ini" double precision[] NOT NULL,
	"ls_selain_gaji_bln_ini" double precision[] NOT NULL,
	"up_gu_tu" double precision[] NOT NULL,
	"realisasi_total" double precision[] NOT NULL,
	"ls_gaji_total" double precision[] NOT NULL,
	"ls_selain_gaji_total" double precision[] NOT NULL,
	"up_gu_tu_total" double precision[] NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_berita" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"kategori_id" uuid NOT NULL,
	"judul" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"ringkasan" text NOT NULL,
	"konten" jsonb NOT NULL,
	"tags" text[],
	"gambar_sampul" varchar(511),
	"caption_gambar" varchar(255),
	"waktu_baca" varchar(63),
	"lampiran" varchar(511),
	"penulis" varchar(127),
	"apakah_headline" boolean DEFAULT false NOT NULL,
	"views" integer DEFAULT 0 NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_kategori_berita" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama" varchar(127) NOT NULL,
	"slug" varchar(127) NOT NULL,
	"deskripsi" varchar(255),
	"urutan" smallint DEFAULT 0 NOT NULL,
	"status" smallint DEFAULT 10 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_dokumen_publik" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"kategori_id" uuid NOT NULL,
	"judul" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"nomor_dokumen" varchar(127),
	"tahun" varchar(15) NOT NULL,
	"deskripsi" text,
	"file_url" varchar(511) NOT NULL,
	"file_tipe" varchar(31) DEFAULT 'pdf' NOT NULL,
	"file_ukuran" varchar(63) NOT NULL,
	"file_size_bytes" integer,
	"apakah_unggulan" boolean DEFAULT false NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_kategori_dokumen" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama" varchar(127) NOT NULL,
	"slug" varchar(127) NOT NULL,
	"deskripsi" varchar(255),
	"urutan" smallint DEFAULT 0 NOT NULL,
	"status" smallint DEFAULT 10 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_faq" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"kategori" varchar(127) DEFAULT 'Umum' NOT NULL,
	"pertanyaan" text NOT NULL,
	"jawaban" text NOT NULL,
	"urutan" smallint DEFAULT 0 NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_kinerja" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"kode" varchar(63) NOT NULL,
	"judul" varchar(127) NOT NULL,
	"deskripsi" text NOT NULL,
	"nilai" varchar(63) NOT NULL,
	"nilai_numerik" numeric(10, 2),
	"satuan" varchar(31) NOT NULL,
	"status_label" varchar(63) NOT NULL,
	"status_color" varchar(31) DEFAULT 'emerald' NOT NULL,
	"target_nilai" varchar(63),
	"periode" varchar(127) NOT NULL,
	"sumber_data" varchar(255) DEFAULT 'Bidang Pengendalian & Laboratorium DLH',
	"urutan" smallint DEFAULT 0 NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_lab_baku_mutu" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"parameter_id" uuid NOT NULL,
	"nomor_regulasi" varchar(127),
	"baku_mutu" text,
	"jenis_rumus" "jenis_rumus_enum" DEFAULT 'range' NOT NULL,
	"keterangan" text,
	"status" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_lab_metode_parameter" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"parameter_id" uuid NOT NULL,
	"nama_metode" varchar(127) NOT NULL,
	"biaya" numeric(15, 2) NOT NULL,
	"dasar_hukum_biaya" varchar(255),
	"instruksi_kerja_dokumen_id" uuid,
	"keterangan" text,
	"status" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_lab_parameter" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama_parameter" varchar(127) NOT NULL,
	"kelompok" varchar(63) NOT NULL,
	"satuan" varchar(31) NOT NULL,
	"urutan" smallint DEFAULT 0 NOT NULL,
	"status" smallint DEFAULT 10 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_lab_pengujian" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"penomoran_id" uuid NOT NULL,
	"klasifikasi_id" uuid,
	"nomor_urut" integer,
	"nomor_template" varchar(127),
	"tahun" integer NOT NULL,
	"permohonan_id" uuid,
	"titik_pantau_id" uuid NOT NULL,
	"kop_surat_id" uuid NOT NULL,
	"nama_lokasi" varchar(127) NOT NULL,
	"alamat_lokasi" varchar(255),
	"latitude" numeric(12, 8),
	"longitude" numeric(12, 8),
	"tanggal" date NOT NULL,
	"tanggal_sampling" timestamp with time zone NOT NULL,
	"jenis_contoh" varchar(63) DEFAULT 'Air Tanah' NOT NULL,
	"kondisi_contoh" varchar(127) DEFAULT 'dikemas dalam Wadah Plastik' NOT NULL,
	"metode_sampling" varchar(127) DEFAULT 'Sesaat (Grab Sampel)' NOT NULL,
	"persyaratan_kesesuaian" varchar(127),
	"metode_pengujian" varchar(255),
	"tempat_ttd" varchar(63) DEFAULT 'Lewoleba' NOT NULL,
	"suhu_udara" numeric(6, 2),
	"kondisi_cuaca" varchar(63),
	"skor_pij" numeric(10, 4),
	"penandatangan1_id" uuid NOT NULL,
	"penandatangan2_id" uuid NOT NULL,
	"penandatangan1_nama" varchar(127) NOT NULL,
	"penandatangan1_nip" varchar(127) NOT NULL,
	"penandatangan1_jabatan" varchar(127) NOT NULL,
	"penandatangan1_pangkat" varchar(127) NOT NULL,
	"penandatangan2_nama" varchar(127) NOT NULL,
	"penandatangan2_nip" varchar(127) NOT NULL,
	"penandatangan2_jabatan" varchar(127) NOT NULL,
	"penandatangan2_pangkat" varchar(127) NOT NULL,
	"catatan_lapangan" text,
	"kesimpulan" text NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_lab_pengujian_detail" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"pengujian_id" uuid NOT NULL,
	"parameter_id" uuid NOT NULL,
	"metode_id" uuid NOT NULL,
	"petugas_penguji_id" uuid NOT NULL,
	"petugas_penguji_nama" varchar(127) NOT NULL,
	"petugas_penguji_nip" varchar(127) NOT NULL,
	"petugas_penguji_jabatan" varchar(127) NOT NULL,
	"petugas_penguji_pangkat" varchar(127) NOT NULL,
	"baku_mutu_id" uuid,
	"nama_parameter" varchar(127) NOT NULL,
	"kelompok_parameter" varchar(63) DEFAULT 'Kimia' NOT NULL,
	"satuan" varchar(31) NOT NULL,
	"metode_analisis" varchar(127) NOT NULL,
	"hasil" text,
	"baku_mutu" text,
	"jenis_rumus" "jenis_rumus_enum",
	"rasio_ci_lij" numeric(15, 6),
	"rasio_ci_lij_baru" numeric(15, 6),
	"keterangan" text,
	"status" smallint DEFAULT 10 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_lab_permohonan" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nomor" integer NOT NULL,
	"jenis" varchar(31) NOT NULL,
	"tahun" integer NOT NULL,
	"tanggal" date NOT NULL,
	"nama_pemohon" varchar(127) NOT NULL,
	"kontak_pemohon" varchar(63) NOT NULL,
	"alamat_pemohon" varchar(255),
	"titik_pantau_id" uuid,
	"nama_lokasi" varchar(127) NOT NULL,
	"lokasi_alamat" varchar(255) NOT NULL,
	"latitude" numeric(12, 8),
	"longitude" numeric(12, 8),
	"total_biaya" numeric(15, 2) DEFAULT '0' NOT NULL,
	"catatan" text,
	"status" smallint DEFAULT 10 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_lab_permohonan_parameter" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"permohonan_id" uuid NOT NULL,
	"parameter_id" uuid NOT NULL,
	"metode_id" uuid NOT NULL,
	"nama_parameter" varchar(127) NOT NULL,
	"satuan" varchar(31) NOT NULL,
	"metode" varchar(127) NOT NULL,
	"biaya" numeric(15, 2) NOT NULL,
	"dasar_hukum_biaya" varchar(255),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_lab_titik_pantau" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama" varchar(127) NOT NULL,
	"alamat" varchar(255) NOT NULL,
	"latitude" numeric(12, 8),
	"longitude" numeric(12, 8),
	"status" smallint DEFAULT 10 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_publik" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama" varchar(255) NOT NULL,
	"deskripsi" text NOT NULL,
	"url" varchar(511),
	"sasaran" varchar(127),
	"waktu_proses" varchar(127),
	"persyaratan" jsonb,
	"prosedur" jsonb,
	"action_label" varchar(63),
	"kontak" varchar(63),
	"urutan" smallint DEFAULT 0 NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_pengaduan" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"nama_pelapor" varchar(63) NOT NULL,
	"email_pelapor" varchar(63) NOT NULL,
	"telepon_pelapor" varchar(31) NOT NULL,
	"no_wa_pelapor" varchar(31),
	"alamat_pelapor" varchar(255) NOT NULL,
	"desa_pelapor" varchar(63) NOT NULL,
	"kecamatan_pelapor" varchar(63) NOT NULL,
	"kabupaten_pelapor" varchar(63) NOT NULL,
	"provinsi_pelapor" varchar(63) NOT NULL,
	"nama_penerima" varchar(255),
	"jabatan_penerima" varchar(255),
	"nip_penerima" varchar(31),
	"sumber_pencemaran" varchar(63),
	"jenis_kegiatan" varchar(255),
	"alamat_terlapor" varchar(255),
	"telepon_terlapor" varchar(31),
	"desa_pencemaran" varchar(63),
	"kecamatan_pencemaran" varchar(63),
	"kabupaten_pencemaran" varchar(63),
	"provinsi_pencemaran" varchar(63),
	"media_lingkungan" varchar(63) NOT NULL,
	"keterangan_pengaduan_sebelumnya" varchar(511),
	"lokasi" varchar(255) NOT NULL,
	"waktu_kejadian" time NOT NULL,
	"tanggal_kejadian" date NOT NULL,
	"bukti_kejadian" varchar(511),
	"dampak" varchar(511) NOT NULL,
	"hubungan_pelapor" varchar(63),
	"latitude" varchar(31) NOT NULL,
	"longitude" varchar(31) NOT NULL,
	"harapan_tindakan" varchar(511),
	"jenis_tindakan" varchar(255),
	"waktu_tindakan" time,
	"tanggal_tindakan" date,
	"uraian_tindakan" varchar(511),
	"bukti_tindakan" varchar(511),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_layanan_program" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"judul" varchar(255) NOT NULL,
	"slug" varchar(255) NOT NULL,
	"kategori" varchar(127) NOT NULL,
	"highlight" varchar(127) NOT NULL,
	"ringkasan" text NOT NULL,
	"deskripsi" text,
	"gambar_sampul" varchar(511),
	"target_wilayah" varchar(255),
	"urutan" smallint DEFAULT 0 NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_akun" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"parent_id" uuid,
	"sipd_id" integer,
	"kode_akun" varchar(63) NOT NULL,
	"nama_akun" varchar(511) NOT NULL,
	"sipd_id_daerah" integer,
	"sipd_id_jns_dana" integer,
	"level" integer NOT NULL,
	"deskripsi" varchar(255),
	"is_bagi_hasil" integer DEFAULT 0 NOT NULL,
	"is_bankeu_khusus" integer DEFAULT 0 NOT NULL,
	"is_bankeu_umum" integer DEFAULT 0 NOT NULL,
	"is_barjas" integer DEFAULT 0 NOT NULL,
	"is_bl" integer DEFAULT 0 NOT NULL,
	"is_bos" integer DEFAULT 0 NOT NULL,
	"is_btt" integer DEFAULT 0 NOT NULL,
	"is_bunga" integer DEFAULT 0 NOT NULL,
	"is_gaji_asn" integer DEFAULT 0 NOT NULL,
	"is_hibah_brg" integer DEFAULT 0 NOT NULL,
	"is_hibah_uang" integer DEFAULT 0 NOT NULL,
	"is_locked" integer DEFAULT 0 NOT NULL,
	"is_modal_tanah" integer DEFAULT 0 NOT NULL,
	"is_pembiayaan" integer DEFAULT 0 NOT NULL,
	"is_pendapatan" integer DEFAULT 0 NOT NULL,
	"is_sosial_brg" integer DEFAULT 0 NOT NULL,
	"is_sosial_uang" integer DEFAULT 0 NOT NULL,
	"is_subsidi" integer DEFAULT 0 NOT NULL,
	"is_tkdn" integer DEFAULT 0 NOT NULL,
	"set_input" integer DEFAULT 1 NOT NULL,
	"set_kab_kota" integer DEFAULT 1 NOT NULL,
	"set_lokus" varchar(63),
	"set_prov" integer DEFAULT 0 NOT NULL,
	"set_perjadin" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_akun_tahun" (
	"tahun" integer NOT NULL,
	"akun_id" uuid NOT NULL,
	CONSTRAINT "dt_perencanaan_akun_tahun_tahun_akun_id_pk" PRIMARY KEY("tahun","akun_id")
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_jadwal" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"tahun" integer NOT NULL,
	"is_perubahan" integer NOT NULL,
	"is_sipd" integer DEFAULT 0 NOT NULL,
	"jadwal_penatausahaan_id" uuid,
	"geser_khusus" integer NOT NULL,
	"nama_sub_tahap" varchar(255) NOT NULL,
	"nama_tahap" varchar(255),
	"tahap_id" uuid NOT NULL,
	"waktu_mulai" timestamp with time zone NOT NULL,
	"waktu_selesai" timestamp with time zone NOT NULL,
	"sipd_id" integer,
	"sipd_jadwal_penatausahaan_id" integer,
	"sipd_jadwal_penatausahaan" varchar(255),
	"status" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_kegiatan" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"sipd_bl_id" integer,
	"giat_id" uuid NOT NULL,
	"kode_bl" varchar(255),
	"sasaran" varchar(511) NOT NULL,
	"jadwal_id" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_giat_capaian" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"tolak_ukur" varchar(511),
	"target" varchar(255),
	"satuan" varchar(255),
	"target_teks" varchar(511),
	"kode_rpjm" varchar(255),
	"rka_giat_id" uuid NOT NULL,
	"sipd_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_giat_hasil" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"tolak_ukur" varchar(511),
	"target" double precision,
	"satuan" varchar(255),
	"target_teks" varchar(511),
	"tolak_ukur_sub" varchar(511),
	"target_sub" varchar(255),
	"satuan_sub" varchar(255),
	"target_sub_teks" varchar(511),
	"sipd_id" integer,
	"rka_giat_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_giat_output" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"tolak_ukur" varchar(511),
	"target" varchar(255),
	"satuan" varchar(255),
	"target_teks" varchar(511),
	"kode_rpjm" varchar(255),
	"kode_renstra" varchar(255),
	"sipd_id" integer,
	"rka_giat_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_pembiayaan" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"tahun" integer NOT NULL,
	"daerah_id" uuid NOT NULL,
	"akun_id" uuid NOT NULL,
	"uraian" varchar(511) NOT NULL,
	"keterangan" varchar(511),
	"volume" double precision DEFAULT 1 NOT NULL,
	"satuan" varchar(63) NOT NULL,
	"koefisien" varchar(255),
	"nilai" double precision DEFAULT 0 NOT NULL,
	"total" double precision DEFAULT 0 NOT NULL,
	"murni" double precision DEFAULT 0 NOT NULL,
	"unit_id" uuid NOT NULL,
	"skpd_id" uuid NOT NULL,
	"rka_skpd_id" uuid NOT NULL,
	"jadwal_id" uuid NOT NULL,
	"jadwal_murni_id" uuid,
	"sipd_id" integer,
	"sipd_id_unik" varchar(255),
	"sipd_daerah_id" integer,
	"sipd_unit_id" integer,
	"sipd_akun_id" integer,
	"sipd_jadwal_id" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_pendapatan" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"tahun" integer NOT NULL,
	"daerah_id" uuid NOT NULL,
	"unit_id" uuid NOT NULL,
	"skpd_id" uuid NOT NULL,
	"rka_skpd_id" uuid NOT NULL,
	"akun_id" uuid NOT NULL,
	"uraian" varchar(511) NOT NULL,
	"keterangan" varchar(511),
	"volume" double precision DEFAULT 1 NOT NULL,
	"satuan" varchar(63) NOT NULL,
	"koefisien" varchar(255) NOT NULL,
	"nilai" bigint DEFAULT 0 NOT NULL,
	"total" bigint DEFAULT 0 NOT NULL,
	"volume_murni" double precision,
	"satuan_murni" varchar(63),
	"koefisien_murni" varchar(255),
	"nilai_murni" bigint,
	"total_murni" bigint,
	"sipd_id" integer,
	"jadwal_id" uuid NOT NULL,
	"jadwal_murni_id" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_skpd" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"tahun" integer NOT NULL,
	"daerah_id" uuid NOT NULL,
	"skpd_id" uuid NOT NULL,
	"unit_id" uuid NOT NULL,
	"tapd_id" uuid,
	"batasan_pagu_skpd" double precision DEFAULT 0 NOT NULL,
	"pagu_validasi_murni" double precision,
	"pagu_validasi" double precision,
	"jadwal_id" uuid NOT NULL,
	"jadwal_murni_id" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	CONSTRAINT "uq_prnc_rka_skpd_id_skpd_id" UNIQUE("id","skpd_id")
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_skpd_kepala" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"rka_skpd_id" uuid NOT NULL,
	"skpd_id" uuid,
	"sub_skpd_id" uuid,
	"kepala_skpd_pegawai_id" uuid,
	"jabatan_kepala_skpd" varchar(127) NOT NULL,
	"nama_kepala_skpd" varchar(127) NOT NULL,
	"nip_kepala_skpd" varchar(63) NOT NULL,
	"pangkat_kepala_skpd" varchar(127)
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_sub_giat_rinci_kel" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama" varchar(511) NOT NULL,
	"is_paket" smallint DEFAULT 0 NOT NULL,
	"nama_jenis_barjas" varchar(255),
	"nama_metode_barjas" varchar(255),
	"rka_sub_giat_id" uuid NOT NULL,
	"sipd_id" integer,
	"sipd_unik_id" varchar(63),
	"sipd_dana_id" integer,
	"sipd_jenis_barjas_id" integer,
	"sipd_metode_barjas_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_sub_giat_rinci_ket" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama" varchar(511) NOT NULL,
	"rka_sub_giat_aktif_id" uuid NOT NULL,
	"sipd_ket_sub_bl_id" integer,
	"sipd_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_sub_giat_rinci" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"jenis_bl" "jenis_bl_enum" NOT NULL,
	"kode_akun" varchar(63) NOT NULL,
	"is_lokus_akun" integer,
	"lokus_akun_teks" varchar(511),
	"kua_murni" varchar(255),
	"kua_pak" varchar(255),
	"standar_harga_id" uuid,
	"kode_standar_harga" varchar(63),
	"nama_standar_harga" varchar(511),
	"nama_standar_nfs" varchar(511),
	"nama_jenis_usul" varchar(511),
	"nama_usulan" varchar(511),
	"koefisien" varchar(255),
	"koefisien_murni" varchar(255),
	"spek" varchar(511),
	"sat_1" varchar(63),
	"sat_2" varchar(63),
	"sat_3" varchar(63),
	"sat_4" varchar(63),
	"vol_1" double precision,
	"vol_2" double precision,
	"vol_3" double precision,
	"vol_4" double precision,
	"volume" double precision,
	"volume_murni" double precision,
	"harga_satuan" double precision DEFAULT 0 NOT NULL,
	"harga_satuan_murni" double precision DEFAULT 0 NOT NULL,
	"pajak" double precision DEFAULT 0,
	"pajak_murni" double precision DEFAULT 0,
	"total_harga" double precision DEFAULT 0,
	"total_harga_murni" double precision DEFAULT 0,
	"set_sisa_kontrak" smallint DEFAULT 0 NOT NULL,
	"ssh_locked" smallint DEFAULT 0 NOT NULL,
	"akun_id" uuid,
	"rka_sub_giat_id" uuid NOT NULL,
	"kelompok_id" uuid,
	"keterangan_id" uuid,
	"rka_sub_giat_dana_id" uuid,
	"sipd_id" integer,
	"sipd_unik_id" varchar(63),
	"sipd_akun_id" integer,
	"sipd_dana_id" integer,
	"sipd_standar_harga_id" integer,
	"sipd_blt_id" integer,
	"sipd_jenis_usul_id" integer,
	"sipd_standar_nfs_id" integer,
	"sipd_usulan_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_sub_giat" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"kode_sub_giat" varchar(63) NOT NULL,
	"nama_sub_giat" varchar(511) NOT NULL,
	"output_teks" varchar(511),
	"waktu_awal" integer NOT NULL,
	"waktu_akhir" integer NOT NULL,
	"pagu" double precision DEFAULT 0 NOT NULL,
	"pagu_murni" double precision DEFAULT 0 NOT NULL,
	"pagu_indikatif" double precision DEFAULT 0 NOT NULL,
	"pagu_n_depan" double precision DEFAULT 0 NOT NULL,
	"pagu_n_lalu" double precision DEFAULT 0 NOT NULL,
	"pagu_n2_depan" double precision DEFAULT 0 NOT NULL,
	"pagu_n2_lalu" double precision DEFAULT 0 NOT NULL,
	"rkpd_murni" double precision DEFAULT 0 NOT NULL,
	"rkpd_pak" double precision DEFAULT 0 NOT NULL,
	"kua_murni" double precision DEFAULT 0 NOT NULL,
	"kua_pak" double precision DEFAULT 0 NOT NULL,
	"daerah_id" uuid NOT NULL,
	"bidur_id" uuid NOT NULL,
	"skpd_id" uuid NOT NULL,
	"sub_skpd_id" uuid NOT NULL,
	"program_id" uuid NOT NULL,
	"giat_id" uuid NOT NULL,
	"sub_giat_id" uuid NOT NULL,
	"rka_giat_id" uuid NOT NULL,
	"rka_skpd_id" uuid NOT NULL,
	"rka_giat_murni_id" uuid,
	"rka_sub_giat_murni_id" uuid,
	"rka_sub_giat_aktif_id" uuid DEFAULT uuidv7() NOT NULL,
	"rka_skpd_murni_id" uuid,
	"jadwal_id" uuid NOT NULL,
	"jadwal_murni_id" uuid,
	"kunci_bl" integer DEFAULT 0 NOT NULL,
	"kunci_bl_rinci" integer DEFAULT 0 NOT NULL,
	"kode_urusan" varchar(63) NOT NULL,
	"nama_urusan" varchar(511) NOT NULL,
	"kode_bidur" varchar(63) NOT NULL,
	"nama_bidur" varchar(511) NOT NULL,
	"kode_skpd" varchar(63) NOT NULL,
	"nama_skpd" varchar(511) NOT NULL,
	"kode_sub_skpd" varchar(63),
	"nama_sub_skpd" varchar(511),
	"kode_program" varchar(63) NOT NULL,
	"nama_program" varchar(511) NOT NULL,
	"kode_giat" varchar(63) NOT NULL,
	"nama_giat" varchar(511) NOT NULL,
	"kode_sbl" varchar(63) NOT NULL,
	"sipd_daerah_id" integer,
	"sipd_bidur_id" integer,
	"sipd_skpd_id" integer,
	"sipd_sub_skpd_id" integer,
	"sipd_program_id" integer,
	"sipd_giat_id" integer,
	"sipd_sub_giat_id" integer,
	"sipd_bl_id" integer,
	"sipd_sub_bl_id" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_sub_giat_dana" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"pagu" double precision DEFAULT 0 NOT NULL,
	"nama_sumber_dana" varchar(255) NOT NULL,
	"kode_sumber_dana" varchar(255) NOT NULL,
	"rka_sub_giat_id" uuid NOT NULL,
	"sumber_dana_id" uuid NOT NULL,
	"sipd_id" integer,
	"sipd_sumber_dana_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_sub_giat_label" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama_label_pusat" varchar(511),
	"nama_label_prov" varchar(511),
	"nama_label_kab_kota" varchar(511),
	"rka_sub_giat_id" uuid NOT NULL,
	"sipd_id" integer,
	"sipd_label_pusat_id" integer,
	"sipd_label_prov_id" integer,
	"sipd_label_kab_kota_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_sub_giat_lokasi" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama_kab_kota" varchar(255),
	"nama_camat" varchar(255),
	"nama_lurah" varchar(255),
	"kab_kota_id" uuid,
	"camat_id" uuid,
	"lurah_id" uuid,
	"rka_sub_giat_id" uuid NOT NULL,
	"sipd_id" integer,
	"sipd_kab_kota_id" integer,
	"sipd_camat_id" integer,
	"sipd_lurah_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_sub_giat_output" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"tolak_ukur" varchar(511),
	"target" varchar(255),
	"satuan" varchar(63),
	"target_teks" varchar(511),
	"tolak_ukur_sub" varchar(511),
	"target_sub" integer,
	"satuan_sub" varchar(63),
	"target_sub_teks" varchar(511),
	"rka_sub_giat_id" uuid NOT NULL,
	"sipd_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_rka_sub_giat_tag" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"rka_sub_giat_id" uuid NOT NULL,
	"tag" varchar(255),
	"sipd_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_satuan" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama_satuan" varchar(255) NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"sipd_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_standar_harga_akun" (
	"standar_harga_id" uuid NOT NULL,
	"akun_id" uuid NOT NULL,
	CONSTRAINT "dt_perencanaan_standar_harga_akun_standar_harga_id_akun_id_pk" PRIMARY KEY("standar_harga_id","akun_id")
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_standar_harga" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"harga" double precision DEFAULT 0 NOT NULL,
	"kelompok" integer NOT NULL,
	"kode_kel_standar_harga" varchar(63) NOT NULL,
	"kode_standar_harga" varchar(63) NOT NULL,
	"nama_kel_standar_harga" varchar(511) NOT NULL,
	"nama_standar_harga" varchar(511) NOT NULL,
	"nilai_tkdn" double precision DEFAULT 0 NOT NULL,
	"satuan" varchar(63) NOT NULL,
	"tahun" integer NOT NULL,
	"tipe_standar_harga" varchar(31) NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"is_pdn" smallint DEFAULT 1 NOT NULL,
	"is_sipd" smallint DEFAULT 0 NOT NULL,
	"spek" varchar(511),
	"sipd_id" integer,
	"sipd_daerah_id" integer,
	"sipd_kel_standar_harga_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_sumber_dana_tahun" (
	"tahun" integer NOT NULL,
	"sumber_dana_id" uuid NOT NULL,
	CONSTRAINT "dt_perencanaan_sumber_dana_tahun_tahun_sumber_dana_id_pk" PRIMARY KEY("tahun","sumber_dana_id")
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_sumber_dana" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"kode_dana" varchar(63) NOT NULL,
	"nama_dana" varchar(511) NOT NULL,
	"level" smallint DEFAULT 1 NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"set_input" smallint DEFAULT 1 NOT NULL,
	"set_kab_kota" smallint DEFAULT 1 NOT NULL,
	"set_prov" smallint DEFAULT 0 NOT NULL,
	"sipd_id" integer,
	"sipd_daerah_id" integer,
	"sipd_jns_dana_id" integer,
	"sipd_type_dana_id" smallint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_tahapan" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama_tahap" varchar(255) NOT NULL,
	"status_tahap" varchar(63),
	"tipe_tahap" varchar(63),
	"status" integer NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_tapd" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama" varchar(255) NOT NULL,
	"status" smallint NOT NULL,
	"is_default" smallint NOT NULL,
	"tahun" integer,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_perencanaan_tapd_anggota" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"tapd_id" uuid NOT NULL,
	"nip" varchar(63) NOT NULL,
	"nama" varchar(255) NOT NULL,
	"jabatan" varchar(255) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_auth_account" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" uuid NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_auth_api_key" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"config_id" text DEFAULT 'default' NOT NULL,
	"name" text,
	"start" text,
	"reference_id" text NOT NULL,
	"prefix" text,
	"key" text NOT NULL,
	"refill_interval" integer,
	"refill_amount" integer,
	"last_refill_at" timestamp,
	"enabled" boolean DEFAULT true,
	"rate_limit_enabled" boolean DEFAULT true,
	"rate_limit_time_window" integer DEFAULT 3600000,
	"rate_limit_max" integer DEFAULT 1000,
	"request_count" integer DEFAULT 0,
	"remaining" integer,
	"last_request" timestamp,
	"expires_at" timestamp,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL,
	"permissions" text,
	"metadata" text
);
--> statement-breakpoint
CREATE TABLE "dt_auth_rate_limit" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"key" text NOT NULL,
	"count" integer NOT NULL,
	"last_request" bigint NOT NULL,
	CONSTRAINT "dt_auth_rate_limit_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "dt_auth_session" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" uuid NOT NULL,
	"impersonated_by" text,
	CONSTRAINT "dt_auth_session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "dt_auth_user" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"role" text DEFAULT 'user',
	"banned" boolean DEFAULT false,
	"ban_reason" text,
	"ban_expires" timestamp,
	"username" text,
	"display_username" text,
	"search_name" text GENERATED ALWAYS AS (translate(lower("dt_auth_user"."name"), E' 	
', '')) STORED,
	CONSTRAINT "dt_auth_user_email_unique" UNIQUE("email"),
	CONSTRAINT "dt_auth_user_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "dt_auth_verification" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_sistem_organisasi" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama" varchar(255) NOT NULL,
	"singkatan" varchar(31),
	"deskripsi" text NOT NULL,
	"visi" text NOT NULL,
	"misi" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"pengumuman" text,
	"alamat_jalan" varchar(255) NOT NULL,
	"desa_kel" varchar(127),
	"kecamatan" varchar(127),
	"kabupaten_kota" varchar(127) DEFAULT 'Lembata' NOT NULL,
	"provinsi" varchar(127) DEFAULT 'Nusa Tenggara Timur' NOT NULL,
	"kode_pos" varchar(15) DEFAULT '86611',
	"notelp" varchar(63),
	"whatsapp" varchar(31),
	"email" varchar(127),
	"logo_url" varchar(511),
	"facebook_url" varchar(255),
	"instagram_url" varchar(255),
	"youtube_url" varchar(255),
	"twitter_url" varchar(255),
	"hero_banner_url" varchar(511),
	"hero_title" varchar(255),
	"hero_deskripsi" text,
	"latitude" varchar(63) DEFAULT '-8.392526772110958',
	"longitude" varchar(63) DEFAULT '123.41397774603502',
	"map_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_sistem_sub_organisasi" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"organisasi_id" uuid NOT NULL,
	"nama" varchar(255) NOT NULL,
	"tugas" text,
	"fungsi" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"nama_kepala" varchar(127),
	"image_url" varchar(511),
	"urutan" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_umum_daerah" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama_daerah" text NOT NULL,
	"level" integer NOT NULL,
	"prop_id" uuid,
	"kab_kota_id" uuid,
	"camat_id" uuid,
	"lurah_id" uuid,
	"sipd_id_prop" integer,
	"sipd_id_kab_kota" integer,
	"sipd_id_camat" integer,
	"sipd_id_lurah" integer,
	"is_desa" integer NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_surat_klasifikasi" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"kode" varchar(63) NOT NULL,
	"nama" varchar(255) NOT NULL,
	"keterangan" varchar(511),
	"kodefikasi" varchar(63),
	"pertimbangan" varchar(511),
	"kategori" "kategori_surat_enum"[] DEFAULT '{"SURAT-KELUAR"}' NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"parent_id" uuid,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_kop_surat" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"skpd_id" uuid,
	"status" smallint DEFAULT 0 NOT NULL,
	"is_default" smallint DEFAULT 0 NOT NULL,
	"jenis" smallint DEFAULT 1 NOT NULL,
	"nama" varchar(255) NOT NULL,
	"top_baris_1" varchar(255),
	"top_baris_1_style" jsonb,
	"top_baris_2" varchar(255),
	"top_baris_2_style" jsonb,
	"top_baris_3" varchar(255),
	"top_baris_3_style" jsonb,
	"top_baris_4" varchar(255),
	"top_baris_4_style" jsonb,
	"top_baris_5" varchar(255),
	"top_baris_5_style" jsonb,
	"top_baris_6" varchar(255),
	"top_baris_6_style" jsonb,
	"top_pemisah" boolean DEFAULT true,
	"top_logo_1" varchar(511),
	"top_logo_1_style" jsonb,
	"top_logo_2" varchar(511),
	"top_logo_2_style" jsonb,
	"bottom_baris_1" varchar(255),
	"bottom_baris_1_style" jsonb,
	"bottom_baris_2" varchar(255),
	"bottom_baris_2_style" jsonb,
	"bottom_baris_3" varchar(255),
	"bottom_baris_3_style" jsonb,
	"bottom_baris_4" varchar(255),
	"bottom_baris_4_style" jsonb,
	"bottom_pemisah" boolean DEFAULT true,
	"bottom_logo_1" varchar(511),
	"bottom_logo_1_style" jsonb,
	"bottom_logo_2" varchar(511),
	"bottom_logo_2_style" jsonb,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_pangkat_golongan" (
	"kode" varchar(15) PRIMARY KEY NOT NULL,
	"pangkat" varchar(63),
	"golongan" varchar(63) NOT NULL,
	"ruang" varchar(63),
	"keterangan" varchar(255),
	"status" smallint DEFAULT 0 NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_pegawai" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"instansi" varchar(255) NOT NULL,
	"jenis_pegawai" "jenis_pegawai_enum" NOT NULL,
	"jenis_kelamin" "jenis_kelamin_enum" NOT NULL,
	"nama" varchar(63) NOT NULL,
	"nama_tanpa_gelar" varchar(63) NOT NULL,
	"nip" varchar(31),
	"gelar_belakang" varchar(31),
	"gelar_depan" varchar(31),
	"nik" varchar(31),
	"alamat" varchar(255),
	"jabatan" varchar(127),
	"kode_pangkat_golongan" varchar(15),
	"eselon" smallint,
	"is_asn" smallint DEFAULT 1 NOT NULL,
	"tempat_lahir" varchar(63),
	"tanggal_lahir" date,
	"tanggal_asn" date,
	"skpd_id" uuid NOT NULL,
	"nama_skpd" varchar(255) NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"is_ttd" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL,
	CONSTRAINT "dt_umum_pegawai_nip_unique" UNIQUE("nip")
);
--> statement-breakpoint
CREATE TABLE "dt_umum_jenis_naskah" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nama" varchar(127) NOT NULL,
	"kode" varchar(31),
	"is_terpusat" boolean DEFAULT false NOT NULL,
	"deskripsi" varchar(255),
	"status" smallint DEFAULT 10 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "dt_umum_jenis_naskah_nama_unique" UNIQUE("nama")
);
--> statement-breakpoint
CREATE TABLE "dt_umum_penomoran" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"jenis_naskah_id" uuid NOT NULL,
	"kategori" "penomoran_kategori_enum" DEFAULT 'SURAT-KELUAR' NOT NULL,
	"tahun" integer NOT NULL,
	"skpd_id" uuid NOT NULL,
	"nama" varchar(255) NOT NULL,
	"kode" varchar(63),
	"template" varchar(127),
	"kode_skpd" varchar(63),
	"nomor_urut" integer DEFAULT 0 NOT NULL,
	"tanggal_terakhir" date,
	"deskripsi" varchar(255),
	"keterangan" varchar(255),
	"status" smallint DEFAULT 0 NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_surat_perjalanan_dinas" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"is_lanjutan" smallint DEFAULT 0 NOT NULL,
	"with_spd" smallint DEFAULT 0 NOT NULL,
	"tingkat_pd" varchar(63),
	"maksud_pd" varchar(511) NOT NULL,
	"maksud_pd_lanjutan" varchar(511),
	"tahun" integer NOT NULL,
	"tanggal_berangkat" date NOT NULL,
	"tanggal_pulang" date NOT NULL,
	"jumlah_hari" integer NOT NULL,
	"alat_angkut" varchar(63) NOT NULL,
	"tempat_berangkat" varchar(255) NOT NULL,
	"tempat_tujuan" varchar(255) NOT NULL,
	"kop_surat_id" uuid,
	"tanggal_spt" date NOT NULL,
	"nama_ttd" varchar(127) NOT NULL,
	"jabatan_ttd" varchar(255),
	"pangkat_ttd" varchar(127),
	"nip_ttd" varchar(31),
	"tempat_ttd" varchar(127) NOT NULL,
	"pegawai_ttd_id" uuid,
	"klasifikasi_id" uuid NOT NULL,
	"no_template" varchar(127),
	"no_urut" integer DEFAULT 0 NOT NULL,
	"penomoran_id" uuid NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"spd_kop_surat_id" uuid,
	"spd_tanggal" date,
	"spd_nama_ttd" varchar(127),
	"spd_jabatan_ttd" varchar(255),
	"spd_pangkat_ttd" varchar(127),
	"spd_nip_ttd" varchar(31),
	"spd_tempat_ttd" varchar(127),
	"spd_pegawai_ttd_id" uuid,
	"kode_rekening" varchar(63),
	"sub_bl_id" uuid,
	"skpd_id" uuid NOT NULL,
	"akun_id" uuid,
	"spd_klasifikasi_id" uuid,
	"spd_no_template" varchar(127),
	"spd_no_urut" integer DEFAULT 0,
	"spd_penomoran_id" uuid,
	"spd_status" smallint DEFAULT 0,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_surat_perjalanan_dinas_dasar" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"perjalanan_dinas_id" uuid NOT NULL,
	"dasar" varchar(511) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_surat_perjalanan_dinas_laporan" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"perjalanan_dinas_id" uuid NOT NULL,
	"umum" text[],
	"dasar" text[],
	"maksud_tujuan" text NOT NULL,
	"kegiatan" text NOT NULL,
	"hasil" text[] NOT NULL,
	"kesimpulan" text NOT NULL,
	"penutup" text NOT NULL,
	"tempat_ttd" varchar(255) NOT NULL,
	"tanggal_laporan" date NOT NULL,
	"nama_ttd" varchar(255) NOT NULL,
	"jabatan_ttd" varchar(255) NOT NULL,
	"pangkat_ttd" varchar(255),
	"nip_ttd" varchar(63),
	"ttd_lines" text[],
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid,
	CONSTRAINT "uq_umum_spd_laporan_perjalanan_dinas_id" UNIQUE("perjalanan_dinas_id")
);
--> statement-breakpoint
CREATE TABLE "dt_umum_surat_perjalanan_dinas_pelaksana" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nomor_urut" integer DEFAULT 0 NOT NULL,
	"eselon" integer DEFAULT 6 NOT NULL,
	"nama" varchar(127) NOT NULL,
	"nip" varchar(31),
	"pangkat_gol" varchar(63),
	"jabatan" varchar(255) NOT NULL,
	"unit_kerja" varchar(255) NOT NULL,
	"tanggal_lahir" date,
	"jenis_pegawai" "jenis_pegawai_enum" NOT NULL,
	"keterangan" varchar(511),
	"is_pengikut" smallint DEFAULT 0 NOT NULL,
	"perjalanan_dinas_id" uuid NOT NULL,
	"pegawai_id" uuid
);
--> statement-breakpoint
CREATE TABLE "dt_umum_surat_perjalanan_dinas_tujuan" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"perjalanan_dinas_id" uuid NOT NULL,
	"tujuan" varchar(511) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_presensi_absen" (
	"id" uuid NOT NULL,
	"skpd_id" uuid NOT NULL,
	"pegawai_id" uuid NOT NULL,
	"tanggal" date NOT NULL,
	"tipe" "tipe_presensi_absen_enum" NOT NULL,
	"keterangan" text,
	"dokumen_url" varchar(511),
	"status" smallint DEFAULT 2 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL,
	CONSTRAINT "dt_umum_presensi_absen_pegawai_id_tanggal_pk" PRIMARY KEY("pegawai_id","tanggal")
);
--> statement-breakpoint
CREATE TABLE "dt_umum_presensi_hari_libur" (
	"id" uuid NOT NULL,
	"tanggal" date PRIMARY KEY NOT NULL,
	"nama" varchar(127) NOT NULL,
	"tipe" varchar(31) NOT NULL,
	"keterangan" text,
	"dokumen_url" varchar(511),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_presensi_jadwal_harian" (
	"pengaturan_id" uuid NOT NULL,
	"hari" smallint NOT NULL,
	"jam_masuk" time NOT NULL,
	"jam_pulang" time NOT NULL,
	"jam_istirahat_mulai" time,
	"jam_istirahat_selesai" time,
	"is_libur" smallint DEFAULT 0 NOT NULL,
	CONSTRAINT "dt_umum_presensi_jadwal_harian_pengaturan_id_hari_pk" PRIMARY KEY("pengaturan_id","hari")
);
--> statement-breakpoint
CREATE TABLE "dt_umum_presensi_log" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"pegawai_id" uuid NOT NULL,
	"tanggal" date NOT NULL,
	"tipe" varchar(255) NOT NULL,
	"waktu" timestamp with time zone,
	"latitude" numeric(10, 8),
	"longitude" numeric(11, 8),
	"foto_url" varchar(255),
	"status" smallint DEFAULT 2 NOT NULL,
	"verifikator_id" uuid,
	"is_luar_radius" smallint NOT NULL,
	"waktu_verifikasi" timestamp with time zone,
	"alasan_penolakan" text,
	"keterangan" text,
	"device_id" varchar(127),
	"sync_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"pengaturan_id" uuid NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_presensi_pegawai" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"pengaturan_id" uuid NOT NULL,
	"pegawai_id" uuid NOT NULL,
	"nomor_urut" smallint NOT NULL,
	"jenis_pegawai" "jenis_pegawai_enum" NOT NULL,
	"jenis_kelamin" "jenis_kelamin_enum" NOT NULL,
	"nama" varchar(63) NOT NULL,
	"nip" varchar(31),
	"jabatan" varchar(127),
	"kode_pangkat_golongan" varchar(15),
	"eselon" smallint,
	"status" smallint DEFAULT 10 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_presensi_pengaturan" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"skpd_id" uuid NOT NULL,
	"latitude" numeric(10, 8) NOT NULL,
	"longitude" numeric(11, 8) NOT NULL,
	"radius" integer NOT NULL,
	"jam_istirahat_mulai" time NOT NULL,
	"jam_istirahat_selesai" time NOT NULL,
	"jam_masuk" time NOT NULL,
	"jam_pulang" time NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"tanggal_mulai" date NOT NULL,
	"tanggal_berakhir" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_skpd" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"kode" varchar(63) NOT NULL,
	"skpd_id" uuid,
	"nama" varchar(255) NOT NULL,
	"singkatan" varchar(63),
	"is_skpd" smallint DEFAULT 0 NOT NULL,
	"is_sub_unit" smallint DEFAULT 0 NOT NULL,
	"status" smallint DEFAULT 0 NOT NULL,
	"is_default" smallint DEFAULT 0 NOT NULL,
	"sipd_daerah_id" integer,
	"sipd_kecamatan_id" integer,
	"sipd_id" integer,
	"sipd_skpd_id" integer,
	"sipd_bidur_ids" integer[] DEFAULT array[]::integer[] NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_surat_keluar" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"skpd_id" uuid NOT NULL,
	"penomoran_id" uuid NOT NULL,
	"klasifikasi_id" uuid NOT NULL,
	"nama_skpd" varchar(255) NOT NULL,
	"tanggal" varchar(31) NOT NULL,
	"no_template" varchar(127),
	"no_urut" integer DEFAULT 0 NOT NULL,
	"tujuan" varchar(511)[] NOT NULL,
	"tembusan" varchar(511)[] NOT NULL,
	"perihal" varchar(511) NOT NULL,
	"isi_ringkas" varchar(511) NOT NULL,
	"sifat" varchar(63) NOT NULL,
	"tahun" integer NOT NULL,
	"keterangan" varchar(255),
	"status" smallint DEFAULT 0 NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_surat_masuk" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"skpd_id" uuid NOT NULL,
	"nama_skpd" varchar(255) NOT NULL,
	"penomoran_id" uuid NOT NULL,
	"tahun" integer NOT NULL,
	"no_urut" integer DEFAULT 0 NOT NULL,
	"no_berkas" varchar(63),
	"pengirim" varchar(255) NOT NULL,
	"tanggal_surat" date NOT NULL,
	"no_surat" varchar(127) NOT NULL,
	"perihal" varchar(511) NOT NULL,
	"no_petunjuk" varchar(63),
	"no_paket" varchar(63),
	"sifat" varchar(63) NOT NULL,
	"tanggal_terima" date NOT NULL,
	"pegawai_id" uuid,
	"nama_penerima" varchar(127) NOT NULL,
	"nip_penerima" varchar(31),
	"pangkat_penerima" varchar(127),
	"status" smallint DEFAULT 0 NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "dt_keuangan_dpa_register" ADD CONSTRAINT "fk_keuangan_dpa_register_jadwal_id" FOREIGN KEY ("jadwal_id") REFERENCES "public"."dt_perencanaan_rka_jadwal"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_keuangan_dpa_register" ADD CONSTRAINT "fk_keuangan_dpa_register_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_keuangan_dpa_register" ADD CONSTRAINT "fk_keuangan_dpa_register_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_keuangan_rak_skpd" ADD CONSTRAINT "fk_keuangan_rak_skpd_jadwal_id" FOREIGN KEY ("jadwal_anggaran_id") REFERENCES "public"."dt_perencanaan_rka_jadwal"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_keuangan_rak_skpd" ADD CONSTRAINT "fk_keuangan_rak_skpd_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_keuangan_rak_skpd" ADD CONSTRAINT "fk_keuangan_rak_skpd_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_keuangan_rak" ADD CONSTRAINT "fk_keuangan_rak_jadwal_id" FOREIGN KEY ("jadwal_anggaran_id") REFERENCES "public"."dt_perencanaan_rka_jadwal"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_keuangan_rak" ADD CONSTRAINT "fk_keuangan_rak_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_keuangan_rak" ADD CONSTRAINT "fk_keuangan_rak_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_keuangan_spj" ADD CONSTRAINT "fk_keuangan_spj_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_keuangan_spj" ADD CONSTRAINT "fk_keuangan_spj_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_layanan_berita" ADD CONSTRAINT "fk_layanan_berita_kategori" FOREIGN KEY ("kategori_id") REFERENCES "public"."dt_layanan_kategori_berita"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_berita" ADD CONSTRAINT "fk_layanan_berita_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_berita" ADD CONSTRAINT "fk_layanan_berita_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_kategori_berita" ADD CONSTRAINT "fk_layanan_kategori_berita_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_kategori_berita" ADD CONSTRAINT "fk_layanan_kategori_berita_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_dokumen_publik" ADD CONSTRAINT "fk_layanan_dokumen_publik_kategori" FOREIGN KEY ("kategori_id") REFERENCES "public"."dt_layanan_kategori_dokumen"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_dokumen_publik" ADD CONSTRAINT "fk_layanan_dokumen_publik_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_dokumen_publik" ADD CONSTRAINT "fk_layanan_dokumen_publik_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_kategori_dokumen" ADD CONSTRAINT "fk_layanan_kategori_dokumen_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_kategori_dokumen" ADD CONSTRAINT "fk_layanan_kategori_dokumen_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_faq" ADD CONSTRAINT "fk_layanan_faq_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_faq" ADD CONSTRAINT "fk_layanan_faq_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_kinerja" ADD CONSTRAINT "fk_layanan_kinerja_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_kinerja" ADD CONSTRAINT "fk_layanan_kinerja_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_baku_mutu" ADD CONSTRAINT "fk_layanan_lab_baku_mutu_parameter_id" FOREIGN KEY ("parameter_id") REFERENCES "public"."dt_layanan_lab_parameter"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_baku_mutu" ADD CONSTRAINT "fk_layanan_lab_baku_mutu_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_baku_mutu" ADD CONSTRAINT "fk_layanan_lab_baku_mutu_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_metode_parameter" ADD CONSTRAINT "fk_layanan_lab_metode_param_id" FOREIGN KEY ("parameter_id") REFERENCES "public"."dt_layanan_lab_parameter"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_metode_parameter" ADD CONSTRAINT "fk_layanan_lab_metode_ik_dokumen_id" FOREIGN KEY ("instruksi_kerja_dokumen_id") REFERENCES "public"."dt_layanan_dokumen_publik"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_metode_parameter" ADD CONSTRAINT "fk_layanan_lab_metode_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_metode_parameter" ADD CONSTRAINT "fk_layanan_lab_metode_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_parameter" ADD CONSTRAINT "fk_layanan_lab_parameter_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_parameter" ADD CONSTRAINT "fk_layanan_lab_parameter_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian" ADD CONSTRAINT "fk_layanan_lab_pengujian_klasifikasi_id" FOREIGN KEY ("klasifikasi_id") REFERENCES "public"."dt_umum_surat_klasifikasi"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian" ADD CONSTRAINT "fk_layanan_lab_pengujian_penomoran_id" FOREIGN KEY ("penomoran_id") REFERENCES "public"."dt_umum_penomoran"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian" ADD CONSTRAINT "fk_layanan_lab_pengujian_permohonan_id" FOREIGN KEY ("permohonan_id") REFERENCES "public"."dt_layanan_lab_permohonan"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian" ADD CONSTRAINT "fk_layanan_lab_pengujian_titik_pantau_id" FOREIGN KEY ("titik_pantau_id") REFERENCES "public"."dt_layanan_lab_titik_pantau"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian" ADD CONSTRAINT "fk_layanan_lab_pengujian_kop_surat_id" FOREIGN KEY ("kop_surat_id") REFERENCES "public"."dt_umum_kop_surat"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian" ADD CONSTRAINT "fk_layanan_lab_pengujian_penandatangan1" FOREIGN KEY ("penandatangan1_id") REFERENCES "public"."dt_umum_pegawai"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian" ADD CONSTRAINT "fk_layanan_lab_pengujian_penandatangan2" FOREIGN KEY ("penandatangan2_id") REFERENCES "public"."dt_umum_pegawai"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian" ADD CONSTRAINT "fk_layanan_lab_pengujian_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian" ADD CONSTRAINT "fk_layanan_lab_pengujian_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian_detail" ADD CONSTRAINT "fk_layanan_lab_pengujian_detail_petugas_penguji" FOREIGN KEY ("petugas_penguji_id") REFERENCES "public"."dt_umum_pegawai"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian_detail" ADD CONSTRAINT "fk_layanan_lab_pengujian_detail_pengujian_id" FOREIGN KEY ("pengujian_id") REFERENCES "public"."dt_layanan_lab_pengujian"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian_detail" ADD CONSTRAINT "fk_layanan_lab_pengujian_detail_parameter_id" FOREIGN KEY ("parameter_id") REFERENCES "public"."dt_layanan_lab_parameter"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian_detail" ADD CONSTRAINT "fk_layanan_lab_pengujian_detail_metode_id" FOREIGN KEY ("metode_id") REFERENCES "public"."dt_layanan_lab_metode_parameter"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian_detail" ADD CONSTRAINT "fk_layanan_lab_pengujian_detail_baku_mutu_id" FOREIGN KEY ("baku_mutu_id") REFERENCES "public"."dt_layanan_lab_baku_mutu"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian_detail" ADD CONSTRAINT "fk_layanan_lab_pengujian_detail_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_pengujian_detail" ADD CONSTRAINT "fk_layanan_lab_pengujian_detail_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_permohonan" ADD CONSTRAINT "fk_layanan_lab_permohonan_titik_pantau_id" FOREIGN KEY ("titik_pantau_id") REFERENCES "public"."dt_layanan_lab_titik_pantau"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_permohonan" ADD CONSTRAINT "fk_layanan_lab_permohonan_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_permohonan" ADD CONSTRAINT "fk_layanan_lab_permohonan_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_permohonan_parameter" ADD CONSTRAINT "fk_layanan_lab_permohonan_parameter_permohonan_id" FOREIGN KEY ("permohonan_id") REFERENCES "public"."dt_layanan_lab_permohonan"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_permohonan_parameter" ADD CONSTRAINT "fk_layanan_lab_permohonan_parameter_parameter_id" FOREIGN KEY ("parameter_id") REFERENCES "public"."dt_layanan_lab_parameter"("id") ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_permohonan_parameter" ADD CONSTRAINT "fk_layanan_lab_permohonan_parameter_metode_id" FOREIGN KEY ("metode_id") REFERENCES "public"."dt_layanan_lab_metode_parameter"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_permohonan_parameter" ADD CONSTRAINT "fk_layanan_lab_permohonan_parameter_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_permohonan_parameter" ADD CONSTRAINT "fk_layanan_lab_permohonan_parameter_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_titik_pantau" ADD CONSTRAINT "fk_layanan_lab_titik_pantau_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_lab_titik_pantau" ADD CONSTRAINT "fk_layanan_lab_titik_pantau_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_publik" ADD CONSTRAINT "fk_layanan_publik_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_publik" ADD CONSTRAINT "fk_layanan_publik_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_pengaduan" ADD CONSTRAINT "fk_layanan_pengaduan_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_pengaduan" ADD CONSTRAINT "fk_layanan_pengaduan_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_program" ADD CONSTRAINT "fk_layanan_program_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_layanan_program" ADD CONSTRAINT "fk_layanan_program_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_akun" ADD CONSTRAINT "fk_perencanaan_akun_parent_id" FOREIGN KEY ("parent_id") REFERENCES "public"."dt_perencanaan_akun"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_akun" ADD CONSTRAINT "fk_perencanaan_akun_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_akun" ADD CONSTRAINT "fk_perencanaan_akun_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_akun_tahun" ADD CONSTRAINT "fk_perencanaan_akun_tahun_akun_id" FOREIGN KEY ("akun_id") REFERENCES "public"."dt_perencanaan_akun"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_jadwal" ADD CONSTRAINT "fk_perencanaan_rka_jadwal_tahap_id" FOREIGN KEY ("tahap_id") REFERENCES "public"."dt_perencanaan_tahapan"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_jadwal" ADD CONSTRAINT "fk_perencanaan_rka_jadwal_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_jadwal" ADD CONSTRAINT "fk_perencanaan_rka_jadwal_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_kegiatan" ADD CONSTRAINT "fk_perencanaan_rka_kegiatan_jadwal_id" FOREIGN KEY ("jadwal_id") REFERENCES "public"."dt_perencanaan_rka_jadwal"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_kegiatan" ADD CONSTRAINT "fk_perencanaan_rka_kegiatan_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_kegiatan" ADD CONSTRAINT "fk_perencanaan_rka_kegiatan_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_giat_capaian" ADD CONSTRAINT "fk_perencanaan_rka_giat_capaian_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_giat_capaian" ADD CONSTRAINT "fk_perencanaan_rka_giat_capaian_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_giat_hasil" ADD CONSTRAINT "fk_perencanaan_rka_giat_hasil_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_giat_hasil" ADD CONSTRAINT "fk_perencanaan_rka_giat_hasil_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_giat_output" ADD CONSTRAINT "fk_perencanaan_rka_giat_output_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_giat_output" ADD CONSTRAINT "fk_perencanaan_rka_giat_output_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_pembiayaan" ADD CONSTRAINT "fk_perencanaan_rka_pembiayaan_daerah_id" FOREIGN KEY ("daerah_id") REFERENCES "public"."dt_umum_daerah"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_pembiayaan" ADD CONSTRAINT "fk_perencanaan_rka_pembiayaan_unit_id" FOREIGN KEY ("unit_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_pembiayaan" ADD CONSTRAINT "fk_perencanaan_rka_pembiayaan_skpd_id" FOREIGN KEY ("skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_pembiayaan" ADD CONSTRAINT "fk_perencanaan_rka_pembiayaan_rka_skpd_id" FOREIGN KEY ("rka_skpd_id") REFERENCES "public"."dt_perencanaan_rka_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_pembiayaan" ADD CONSTRAINT "fk_perencanaan_rka_pembiayaan_akun_id" FOREIGN KEY ("akun_id") REFERENCES "public"."dt_perencanaan_akun"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_pembiayaan" ADD CONSTRAINT "fk_perencanaan_rka_pembiayaan_jadwal_id" FOREIGN KEY ("jadwal_id") REFERENCES "public"."dt_perencanaan_rka_jadwal"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_pendapatan" ADD CONSTRAINT "fk_perencanaan_rka_pendapatan_daerah_id" FOREIGN KEY ("daerah_id") REFERENCES "public"."dt_umum_daerah"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_pendapatan" ADD CONSTRAINT "fk_perencanaan_rka_pendapatan_unit_id" FOREIGN KEY ("unit_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_pendapatan" ADD CONSTRAINT "fk_perencanaan_rka_pendapatan_skpd_id" FOREIGN KEY ("skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_pendapatan" ADD CONSTRAINT "fk_perencanaan_rka_pendapatan_rka_skpd_id" FOREIGN KEY ("rka_skpd_id") REFERENCES "public"."dt_perencanaan_rka_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_pendapatan" ADD CONSTRAINT "fk_perencanaan_rka_pendapatan_akun_id" FOREIGN KEY ("akun_id") REFERENCES "public"."dt_perencanaan_akun"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_pendapatan" ADD CONSTRAINT "fk_perencanaan_rka_pendapatan_jadwal_id" FOREIGN KEY ("jadwal_id") REFERENCES "public"."dt_perencanaan_rka_jadwal"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_skpd" ADD CONSTRAINT "fk_perencanaan_rka_skpd_daerah_id" FOREIGN KEY ("daerah_id") REFERENCES "public"."dt_umum_daerah"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_skpd" ADD CONSTRAINT "fk_perencanaan_rka_skpd_tapd_id" FOREIGN KEY ("tapd_id") REFERENCES "public"."dt_perencanaan_tapd"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_skpd" ADD CONSTRAINT "fk_perencanaan_rka_skpd_skpd_id" FOREIGN KEY ("skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_skpd" ADD CONSTRAINT "fk_perencanaan_rka_skpd_jadwal_id" FOREIGN KEY ("jadwal_id") REFERENCES "public"."dt_perencanaan_rka_jadwal"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_skpd_kepala" ADD CONSTRAINT "fk_perencanaan_rka_skpd_kepala_rka_skpd_id" FOREIGN KEY ("rka_skpd_id") REFERENCES "public"."dt_perencanaan_rka_skpd"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_skpd_kepala" ADD CONSTRAINT "fk_perencanaan_rka_skpd_skpd_id" FOREIGN KEY ("skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_skpd_kepala" ADD CONSTRAINT "fk_perencanaan_rka_skpd_sub_skpd_id" FOREIGN KEY ("sub_skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_rinci_kel" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_rinci_kel_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_rinci_kel" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_rinci_kel_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_rinci_ket" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_rinci_ket_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_rinci_ket" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_rinci_ket_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_rinci" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_rinci_rka_sub_giat_id" FOREIGN KEY ("rka_sub_giat_id") REFERENCES "public"."dt_perencanaan_rka_sub_giat"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_rinci" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_rinci_kelompok_id" FOREIGN KEY ("kelompok_id") REFERENCES "public"."dt_perencanaan_rka_sub_giat_rinci_kel"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_rinci" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_rinci_keterangan_id" FOREIGN KEY ("keterangan_id") REFERENCES "public"."dt_perencanaan_rka_sub_giat_rinci_ket"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_rinci" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_rinci_rka_sub_giat_dana_id" FOREIGN KEY ("rka_sub_giat_dana_id") REFERENCES "public"."dt_perencanaan_rka_sub_giat_dana"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_rinci" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_rinci_akun_id" FOREIGN KEY ("akun_id") REFERENCES "public"."dt_perencanaan_akun"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_rinci" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_rinci_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_rinci" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_rinci_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_daerah_id" FOREIGN KEY ("daerah_id") REFERENCES "public"."dt_umum_daerah"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_jadwal_id" FOREIGN KEY ("jadwal_id") REFERENCES "public"."dt_perencanaan_rka_jadwal"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_jadwal_murni_id" FOREIGN KEY ("jadwal_murni_id") REFERENCES "public"."dt_perencanaan_rka_jadwal"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_dana" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_dana_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_dana" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_dana_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_label" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_label_rka_sub_giat_id" FOREIGN KEY ("rka_sub_giat_id") REFERENCES "public"."dt_perencanaan_rka_sub_giat"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_label" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_label_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_label" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_label_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_lokasi" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_lokasi_rka_sub_giat_id" FOREIGN KEY ("rka_sub_giat_id") REFERENCES "public"."dt_perencanaan_rka_sub_giat"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_lokasi" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_lokasi_kab_kota_id" FOREIGN KEY ("kab_kota_id") REFERENCES "public"."dt_umum_daerah"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_lokasi" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_lokasi_camat_id" FOREIGN KEY ("camat_id") REFERENCES "public"."dt_umum_daerah"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_lokasi" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_lokasi_lurah_id" FOREIGN KEY ("lurah_id") REFERENCES "public"."dt_umum_daerah"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_lokasi" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_lokasi_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_lokasi" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_lokasi_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_output" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_output_rka_sub_giat_id" FOREIGN KEY ("rka_sub_giat_id") REFERENCES "public"."dt_perencanaan_rka_sub_giat"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_output" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_output_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_output" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_output_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_tag" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_tag_rka_sub_giat_id" FOREIGN KEY ("rka_sub_giat_id") REFERENCES "public"."dt_perencanaan_rka_sub_giat"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_tag" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_tag_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_rka_sub_giat_tag" ADD CONSTRAINT "fk_perencanaan_rka_sub_giat_tag_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_satuan" ADD CONSTRAINT "fk_perencanaan_satuan_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_satuan" ADD CONSTRAINT "fk_perencanaan_satuan_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_standar_harga_akun" ADD CONSTRAINT "fk_perencanaan_standar_harga_akun_standar_harga_id" FOREIGN KEY ("standar_harga_id") REFERENCES "public"."dt_perencanaan_standar_harga"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_standar_harga_akun" ADD CONSTRAINT "fk_perencanaan_standar_harga_akun_akun_id" FOREIGN KEY ("akun_id") REFERENCES "public"."dt_perencanaan_akun"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_standar_harga" ADD CONSTRAINT "fk_perencanaan_standar_harga_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_standar_harga" ADD CONSTRAINT "fk_perencanaan_standar_harga_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_sumber_dana_tahun" ADD CONSTRAINT "fk_perencanaan_sumber_dana_tahun_sumber_dana_id" FOREIGN KEY ("sumber_dana_id") REFERENCES "public"."dt_perencanaan_sumber_dana"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_sumber_dana" ADD CONSTRAINT "fk_perencanaan_sumber_dana_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_sumber_dana" ADD CONSTRAINT "fk_perencanaan_sumber_dana_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_tahapan" ADD CONSTRAINT "fk_perencanaan_tahapan_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_tahapan" ADD CONSTRAINT "fk_perencanaan_tahapan_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_tapd" ADD CONSTRAINT "fk_perencanaan_tapd_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_tapd" ADD CONSTRAINT "fk_perencanaan_tapd_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_perencanaan_tapd_anggota" ADD CONSTRAINT "fk_perencanaan_tapd_anggota_tapd_id" FOREIGN KEY ("tapd_id") REFERENCES "public"."dt_perencanaan_tapd"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_auth_account" ADD CONSTRAINT "dt_auth_account_user_id_dt_auth_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."dt_auth_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_auth_session" ADD CONSTRAINT "fk_auth_session_user_id" FOREIGN KEY ("user_id") REFERENCES "public"."dt_auth_user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_sistem_organisasi" ADD CONSTRAINT "fk_sistem_organisasi_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_sistem_organisasi" ADD CONSTRAINT "fk_sistem_organisasi_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_sistem_sub_organisasi" ADD CONSTRAINT "fk_sistem_sub_organisasi_organisasi_id" FOREIGN KEY ("organisasi_id") REFERENCES "public"."dt_sistem_organisasi"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_sistem_sub_organisasi" ADD CONSTRAINT "fk_sistem_sub_organisasi_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_sistem_sub_organisasi" ADD CONSTRAINT "fk_sistem_sub_organisasi_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_umum_daerah" ADD CONSTRAINT "fk_umum_daerah_prop_id" FOREIGN KEY ("prop_id") REFERENCES "public"."dt_umum_daerah"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_umum_daerah" ADD CONSTRAINT "fk_umum_daerah_kab_kota_id" FOREIGN KEY ("kab_kota_id") REFERENCES "public"."dt_umum_daerah"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_umum_daerah" ADD CONSTRAINT "fk_umum_daerah_camat_id" FOREIGN KEY ("camat_id") REFERENCES "public"."dt_umum_daerah"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_umum_daerah" ADD CONSTRAINT "fk_umum_daerah_lurah_id" FOREIGN KEY ("lurah_id") REFERENCES "public"."dt_umum_daerah"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_umum_daerah" ADD CONSTRAINT "fk_umum_daerah_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_umum_daerah" ADD CONSTRAINT "fk_umum_daerah_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_klasifikasi" ADD CONSTRAINT "fk_umum_surat_klasifikasi_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_klasifikasi" ADD CONSTRAINT "fk_umum_surat_klasifikasi_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_kop_surat" ADD CONSTRAINT "fk_umum_kop_surat_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_kop_surat" ADD CONSTRAINT "fk_umum_kop_surat_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_pangkat_golongan" ADD CONSTRAINT "fk_umum_pangkat_golongan_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_pangkat_golongan" ADD CONSTRAINT "fk_umum_pangkat_golongan_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_pegawai" ADD CONSTRAINT "fk_umum_pegawai_kode_pangkat_golongan" FOREIGN KEY ("kode_pangkat_golongan") REFERENCES "public"."dt_umum_pangkat_golongan"("kode") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_pegawai" ADD CONSTRAINT "fk_umum_pegawai_skpd_id" FOREIGN KEY ("skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_pegawai" ADD CONSTRAINT "fk_umum_pegawai_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_pegawai" ADD CONSTRAINT "fk_umum_pegawai_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_penomoran" ADD CONSTRAINT "fk_umum_penomoran_jenis_naskah_id" FOREIGN KEY ("jenis_naskah_id") REFERENCES "public"."dt_umum_jenis_naskah"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_penomoran" ADD CONSTRAINT "fk_umum_penomoran_skpd_id" FOREIGN KEY ("skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_penomoran" ADD CONSTRAINT "fk_umum_penomoran_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_penomoran" ADD CONSTRAINT "fk_umum_penomoran_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_kop_surat_id" FOREIGN KEY ("kop_surat_id") REFERENCES "public"."dt_umum_kop_surat"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_pegawai_ttd_id" FOREIGN KEY ("pegawai_ttd_id") REFERENCES "public"."dt_umum_pegawai"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_klasifikasi_id" FOREIGN KEY ("klasifikasi_id") REFERENCES "public"."dt_umum_surat_klasifikasi"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_penomoran_id" FOREIGN KEY ("penomoran_id") REFERENCES "public"."dt_umum_penomoran"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_spd_kop_surat_id" FOREIGN KEY ("spd_kop_surat_id") REFERENCES "public"."dt_umum_kop_surat"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_spd_pegawai_ttd_id" FOREIGN KEY ("spd_pegawai_ttd_id") REFERENCES "public"."dt_umum_pegawai"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_spd_klasifikasi_id" FOREIGN KEY ("spd_klasifikasi_id") REFERENCES "public"."dt_umum_surat_klasifikasi"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_spd_penomoran_id" FOREIGN KEY ("spd_penomoran_id") REFERENCES "public"."dt_umum_penomoran"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_skpd_id" FOREIGN KEY ("skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas_dasar" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_dasar_perjalanan_dinas_id" FOREIGN KEY ("perjalanan_dinas_id") REFERENCES "public"."dt_umum_surat_perjalanan_dinas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas_laporan" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_laporan_perjalanan_dinas_id" FOREIGN KEY ("perjalanan_dinas_id") REFERENCES "public"."dt_umum_surat_perjalanan_dinas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas_pelaksana" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_pelaksana_pangkat_gol" FOREIGN KEY ("pangkat_gol") REFERENCES "public"."dt_umum_pangkat_golongan"("kode") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas_pelaksana" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_pelaksana_perjalanan_dinas_id" FOREIGN KEY ("perjalanan_dinas_id") REFERENCES "public"."dt_umum_surat_perjalanan_dinas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas_pelaksana" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_pelaksana_pegawai_id" FOREIGN KEY ("pegawai_id") REFERENCES "public"."dt_umum_pegawai"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas_tujuan" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_tujuan_perjalanan_dinas_id" FOREIGN KEY ("perjalanan_dinas_id") REFERENCES "public"."dt_umum_surat_perjalanan_dinas"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_absen" ADD CONSTRAINT "fk_presensi_absen_pegawai_id" FOREIGN KEY ("pegawai_id") REFERENCES "public"."dt_umum_pegawai"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_absen" ADD CONSTRAINT "fk_presensi_absen_skpd_id" FOREIGN KEY ("skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_absen" ADD CONSTRAINT "fk_presensi_absen_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_absen" ADD CONSTRAINT "fk_presensi_absen_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_hari_libur" ADD CONSTRAINT "fk_presensi_hari_libur_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_hari_libur" ADD CONSTRAINT "fk_presensi_hari_libur_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_jadwal_harian" ADD CONSTRAINT "fk_presensi_jadwal_harian_pengaturan_id" FOREIGN KEY ("pengaturan_id") REFERENCES "public"."dt_umum_presensi_pengaturan"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_log" ADD CONSTRAINT "fk_presensi_log_pengaturan_id" FOREIGN KEY ("pengaturan_id") REFERENCES "public"."dt_umum_presensi_pengaturan"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_log" ADD CONSTRAINT "fk_presensi_log_pegawai_id" FOREIGN KEY ("pegawai_id") REFERENCES "public"."dt_umum_pegawai"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_log" ADD CONSTRAINT "fk_presensi_log_verifikator_id" FOREIGN KEY ("verifikator_id") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_pegawai" ADD CONSTRAINT "fk_presensi_pegawai_pengaturan_id" FOREIGN KEY ("pengaturan_id") REFERENCES "public"."dt_umum_presensi_pengaturan"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_pegawai" ADD CONSTRAINT "fk_presensi_pegawai_pangkat_golongan_id" FOREIGN KEY ("kode_pangkat_golongan") REFERENCES "public"."dt_umum_pangkat_golongan"("kode") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_pegawai" ADD CONSTRAINT "fk_presensi_pegawai_pegawai_id" FOREIGN KEY ("pegawai_id") REFERENCES "public"."dt_umum_pegawai"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_pengaturan" ADD CONSTRAINT "fk_presensi_pengaturan_skpd_id" FOREIGN KEY ("skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_pengaturan" ADD CONSTRAINT "fk_presensi_pengaturan_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_presensi_pengaturan" ADD CONSTRAINT "fk_presensi_pengaturan_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_skpd" ADD CONSTRAINT "fk_umum_skpd_skpd_id" FOREIGN KEY ("skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_skpd" ADD CONSTRAINT "fk_umum_skpd_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_skpd" ADD CONSTRAINT "fk_umum_skpd_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_keluar" ADD CONSTRAINT "fk_umum_surat_keluar_skpd_id" FOREIGN KEY ("skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_keluar" ADD CONSTRAINT "fk_umum_surat_keluar_penomoran_id" FOREIGN KEY ("penomoran_id") REFERENCES "public"."dt_umum_penomoran"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_keluar" ADD CONSTRAINT "fk_umum_surat_keluar_klasifikasi_id" FOREIGN KEY ("klasifikasi_id") REFERENCES "public"."dt_umum_surat_klasifikasi"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_keluar" ADD CONSTRAINT "fk_umum_surat_keluar_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_keluar" ADD CONSTRAINT "fk_umum_surat_keluar_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_masuk" ADD CONSTRAINT "fk_umum_surat_masuk_skpd_id" FOREIGN KEY ("skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_masuk" ADD CONSTRAINT "fk_umum_surat_masuk_penomoran_id" FOREIGN KEY ("penomoran_id") REFERENCES "public"."dt_umum_penomoran"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_masuk" ADD CONSTRAINT "fk_umum_surat_masuk_pegawai_id" FOREIGN KEY ("pegawai_id") REFERENCES "public"."dt_umum_pegawai"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_masuk" ADD CONSTRAINT "fk_umum_surat_masuk_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_masuk" ADD CONSTRAINT "fk_umum_surat_masuk_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_keuangan_dpa_register_unique" ON "dt_keuangan_dpa_register" USING btree ("skpd_id","jadwal_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_keuangan_rak_skpd_unique" ON "dt_keuangan_rak_skpd" USING btree ("skpd_id","jadwal_anggaran_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_keuangan_rak_unique" ON "dt_keuangan_rak" USING btree ("jadwal_anggaran_id","rka_sub_giat_id","kode_akun");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_keuangan_spj_unique" ON "dt_keuangan_spj" USING btree ("tahun","id_skpd","kode_urut");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_layanan_berita_slug" ON "dt_layanan_berita" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "idx_layanan_berita_kategori" ON "dt_layanan_berita" USING btree ("kategori_id");--> statement-breakpoint
CREATE INDEX "idx_layanan_berita_status_published" ON "dt_layanan_berita" USING btree ("status","published_at");--> statement-breakpoint
CREATE INDEX "idx_layanan_berita_tags" ON "dt_layanan_berita" USING gin ("tags");--> statement-breakpoint
CREATE INDEX "idx_layanan_berita_search" ON "dt_layanan_berita" USING gin ((coalesce("judul", '') || ' ' || coalesce("ringkasan", '')) gin_trgm_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "idx_layanan_kategori_berita_slug" ON "dt_layanan_kategori_berita" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_layanan_dokumen_publik_slug" ON "dt_layanan_dokumen_publik" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "idx_layanan_dokumen_publik_kategori" ON "dt_layanan_dokumen_publik" USING btree ("kategori_id");--> statement-breakpoint
CREATE INDEX "idx_layanan_dokumen_publik_tahun" ON "dt_layanan_dokumen_publik" USING btree ("tahun");--> statement-breakpoint
CREATE INDEX "idx_layanan_dokumen_publik_status" ON "dt_layanan_dokumen_publik" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_layanan_dokumen_publik_published_at" ON "dt_layanan_dokumen_publik" USING btree ("published_at");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_layanan_kategori_dokumen_slug" ON "dt_layanan_kategori_dokumen" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "idx_layanan_faq_status_urutan" ON "dt_layanan_faq" USING btree ("status","urutan");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_layanan_kinerja_kode" ON "dt_layanan_kinerja" USING btree ("kode");--> statement-breakpoint
CREATE INDEX "idx_layanan_kinerja_landing" ON "dt_layanan_kinerja" USING btree ("status","urutan");--> statement-breakpoint
CREATE INDEX "idx_layanan_lab_baku_mutu_parameter_id" ON "dt_layanan_lab_baku_mutu" USING btree ("parameter_id");--> statement-breakpoint
CREATE INDEX "idx_layanan_lab_metode_param_id" ON "dt_layanan_lab_metode_parameter" USING btree ("parameter_id");--> statement-breakpoint
CREATE INDEX "idx_layanan_lab_parameter_nama" ON "dt_layanan_lab_parameter" USING gin ("nama_parameter" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_layanan_lab_parameter_kelompok" ON "dt_layanan_lab_parameter" USING btree ("kelompok");--> statement-breakpoint
CREATE INDEX "idx_layanan_lab_pengujian_penomoran_id" ON "dt_layanan_lab_pengujian" USING btree ("penomoran_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_layanan_lab_pengujian_penomoran_nomor_urut" ON "dt_layanan_lab_pengujian" USING btree ("penomoran_id","nomor_urut") WHERE "dt_layanan_lab_pengujian"."nomor_urut" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_layanan_lab_pengujian_detail_pengujian_id" ON "dt_layanan_lab_pengujian_detail" USING btree ("pengujian_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_layanan_lab_permohonan_nomor_permohonan" ON "dt_layanan_lab_permohonan" USING btree ("tahun","nomor");--> statement-breakpoint
CREATE INDEX "idx_layanan_lab_permohonan_jenis_pemohon" ON "dt_layanan_lab_permohonan" USING btree ("jenis");--> statement-breakpoint
CREATE INDEX "idx_layanan_lab_permohonan_parameter_permohonan_id" ON "dt_layanan_lab_permohonan_parameter" USING btree ("permohonan_id");--> statement-breakpoint
CREATE INDEX "idx_layanan_lab_titik_pantau_nama_titik" ON "dt_layanan_lab_titik_pantau" USING gin ("nama" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_layanan_publik_landing" ON "dt_layanan_publik" USING btree ("status","urutan");--> statement-breakpoint
CREATE INDEX "idx_layanan_pengaduan_search" ON "dt_layanan_pengaduan" USING gin ((coalesce("nama_pelapor", '') || ' ' || coalesce("alamat_pelapor", '')) gin_trgm_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "idx_layanan_program_slug" ON "dt_layanan_program" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "idx_layanan_program_status_urutan" ON "dt_layanan_program" USING btree ("status","urutan");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_akun_kode_id" ON "dt_perencanaan_akun" USING btree ("kode_akun","id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_akun_search" ON "dt_perencanaan_akun" USING gin ((coalesce("nama_akun", '') || ' ' || coalesce("kode_akun", '') || ' ' || coalesce("deskripsi", '')) gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_perencanaan_akun_level" ON "dt_perencanaan_akun" USING btree ("level");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_akun_is_barjas" ON "dt_perencanaan_akun" USING btree ("is_barjas");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_akun_is_gaji_asn" ON "dt_perencanaan_akun" USING btree ("is_gaji_asn");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_akun_set_input" ON "dt_perencanaan_akun" USING btree ("set_input");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_akun_is_pendapatan" ON "dt_perencanaan_akun" USING btree ("is_pendapatan");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_akun_tahun_cursor" ON "dt_perencanaan_akun_tahun" USING btree ("tahun","akun_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_perencanaan_rka_jadwal_active_per_tahun" ON "dt_perencanaan_rka_jadwal" USING btree ("tahun","is_sipd") WHERE "dt_perencanaan_rka_jadwal"."status" = 10;--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_giat_capaian_rka_giat_id" ON "dt_perencanaan_rka_giat_capaian" USING btree ("rka_giat_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_giat_hasil_rka_giat_id" ON "dt_perencanaan_rka_giat_hasil" USING btree ("rka_giat_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_giat_output_rka_giat_id" ON "dt_perencanaan_rka_giat_output" USING btree ("rka_giat_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_prnc_rka_skpd_kepala_rka_skpd" ON "dt_perencanaan_rka_skpd_kepala" USING btree ("rka_skpd_id","skpd_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_prnc_rka_skpd_kepala_rka_sub" ON "dt_perencanaan_rka_skpd_kepala" USING btree ("rka_skpd_id","sub_skpd_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_sub_giat_rinci_kel_rka_sub_giat_id" ON "dt_perencanaan_rka_sub_giat_rinci_kel" USING btree ("rka_sub_giat_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_sub_giat_rinci_ket_rka_sub_giat_id" ON "dt_perencanaan_rka_sub_giat_rinci_ket" USING btree ("rka_sub_giat_aktif_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_perencanaan_rka_sub_giat_rinci_ket_sipd_ket_sub_bl_id" ON "dt_perencanaan_rka_sub_giat_rinci_ket" USING btree ("sipd_ket_sub_bl_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_sub_giat_rinci_rka_sub_giat_id" ON "dt_perencanaan_rka_sub_giat_rinci" USING btree ("rka_sub_giat_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_sub_giat_rinci_kelompok_id" ON "dt_perencanaan_rka_sub_giat_rinci" USING btree ("kelompok_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_sub_giat_rinci_keterangan_id" ON "dt_perencanaan_rka_sub_giat_rinci" USING btree ("keterangan_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_sub_giat_rinci_rka_sub_giat_dana_id" ON "dt_perencanaan_rka_sub_giat_rinci" USING btree ("rka_sub_giat_dana_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_sub_giat_rinci_akun_id" ON "dt_perencanaan_rka_sub_giat_rinci" USING btree ("akun_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_perencanaan_rka_sub_giat_active" ON "dt_perencanaan_rka_sub_giat" USING btree ("rka_sub_giat_aktif_id","jadwal_id") WHERE "dt_perencanaan_rka_sub_giat"."rka_sub_giat_aktif_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_sub_giat_aktif_id" ON "dt_perencanaan_rka_sub_giat" USING btree ("rka_sub_giat_aktif_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_sub_giat_rka_giat_id" ON "dt_perencanaan_rka_sub_giat" USING btree ("rka_giat_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_sub_giat_rka_skpd_id" ON "dt_perencanaan_rka_sub_giat" USING btree ("rka_skpd_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_sub_giat_rka_giat_murni_id" ON "dt_perencanaan_rka_sub_giat" USING btree ("rka_giat_murni_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_sub_giat_rka_skpd_murni_id" ON "dt_perencanaan_rka_sub_giat" USING btree ("rka_skpd_murni_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_sub_giat_dana_rka_sub_giat_id" ON "dt_perencanaan_rka_sub_giat_dana" USING btree ("rka_sub_giat_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_rka_sub_giat_dana_sumber_dana_id" ON "dt_perencanaan_rka_sub_giat_dana" USING btree ("sumber_dana_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_perencanaan_satuan_sipd_id" ON "dt_perencanaan_satuan" USING btree ("sipd_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_perencanaan_standar_harga_sipd_id" ON "dt_perencanaan_standar_harga" USING btree ("sipd_id");--> statement-breakpoint
CREATE INDEX "idx_perencanaan_sumber_dana_tahun_cursor" ON "dt_perencanaan_sumber_dana_tahun" USING btree ("tahun","sumber_dana_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_perencanaan_sumber_dana_sipd_id" ON "dt_perencanaan_sumber_dana" USING btree ("sipd_id");--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "dt_auth_account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "apikey_configId_idx" ON "dt_auth_api_key" USING btree ("config_id");--> statement-breakpoint
CREATE INDEX "apikey_referenceId_idx" ON "dt_auth_api_key" USING btree ("reference_id");--> statement-breakpoint
CREATE INDEX "apikey_key_idx" ON "dt_auth_api_key" USING btree ("key");--> statement-breakpoint
CREATE INDEX "idx_auth_session_user_id" ON "dt_auth_session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_auth_verification_identifier" ON "dt_auth_verification" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "idx_sistem_sub_organisasi_organisasi_id" ON "dt_sistem_sub_organisasi" USING btree ("organisasi_id");--> statement-breakpoint
CREATE INDEX "idx_sistem_sub_organisasi_urutan" ON "dt_sistem_sub_organisasi" USING btree ("urutan");--> statement-breakpoint
CREATE INDEX "idx_umum_daerah_search" ON "dt_umum_daerah" USING gin ((coalesce("nama_daerah", '')) gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_umum_surat_klasifikasi_search" ON "dt_umum_surat_klasifikasi" USING gin ((coalesce("nama", '') || ' ' || coalesce("kode", '')) gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_umum_surat_klasifikasi_kategori" ON "dt_umum_surat_klasifikasi" USING gin ("kategori");--> statement-breakpoint
CREATE INDEX "idx_umum_kop_surat_search" ON "dt_umum_kop_surat" USING gin ("nama" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_umum_kop_surat_is_default_skpd" ON "dt_umum_kop_surat" USING btree ("is_default","skpd_id") WHERE "dt_umum_kop_surat"."is_default" = 1;--> statement-breakpoint
CREATE INDEX "idx_umum_pangkat_golongan_search" ON "dt_umum_pangkat_golongan" USING gin ((coalesce("pangkat", '') || ' ' || coalesce("golongan", '') || ' ' || coalesce("ruang", '') || ' ' || coalesce("keterangan", '')) gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_umum_pegawai_search" ON "dt_umum_pegawai" USING gin ((coalesce("nama", '') || ' ' || coalesce("jabatan", '')) gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_umum_jenis_naskah_search" ON "dt_umum_jenis_naskah" USING gin ((coalesce("nama", '') || ' ' || coalesce("kode", '')) gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_umum_penomoran_search" ON "dt_umum_penomoran" USING gin ((coalesce("nama", '')) gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_umum_penomoran_jenis_naskah_id" ON "dt_umum_penomoran" USING btree ("jenis_naskah_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_umum_penomoran_jenis_naskah_skpd_tahun" ON "dt_umum_penomoran" USING btree ("jenis_naskah_id","skpd_id","tahun") WHERE "dt_umum_penomoran"."status" = 10;--> statement-breakpoint
CREATE INDEX "idx_umum_surat_perjalanan_dinas_search" ON "dt_umum_surat_perjalanan_dinas" USING gin ((coalesce("maksud_pd", '') || ' ' || coalesce("tempat_tujuan", '')) gin_trgm_ops);--> statement-breakpoint
CREATE UNIQUE INDEX "uq_umum_surat_perjalanan_dinas_pelaksana_pegawai" ON "dt_umum_surat_perjalanan_dinas_pelaksana" USING btree ("perjalanan_dinas_id","pegawai_id") WHERE "dt_umum_surat_perjalanan_dinas_pelaksana"."pegawai_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "idx_presensi_log_pegawai_tanggal_tipe" ON "dt_umum_presensi_log" USING btree ("pegawai_id","tanggal","tipe");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_presensi_pegawai_pengaturan_pegawai" ON "dt_umum_presensi_pegawai" USING btree ("pengaturan_id","pegawai_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_presensi_pengaturan_skpd_active" ON "dt_umum_presensi_pengaturan" USING btree ("skpd_id") WHERE "dt_umum_presensi_pengaturan"."status" = 10;--> statement-breakpoint
CREATE INDEX "idx_umum_skpd_search" ON "dt_umum_skpd" USING gin ((coalesce("nama", '') || ' ' || coalesce("kode", '')) gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_umum_skpd_is_default" ON "dt_umum_skpd" USING btree ("is_default") WHERE "dt_umum_skpd"."is_default" = 1;--> statement-breakpoint
CREATE INDEX "idx_umum_surat_keluar_search" ON "dt_umum_surat_keluar" USING gin ((coalesce("perihal", '') || ' ' || coalesce("nama_skpd", '')) gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_umum_surat_masuk_search" ON "dt_umum_surat_masuk" USING gin ((coalesce("no_surat", '') || ' ' || coalesce("pengirim", '') || ' ' || coalesce("perihal", '')) gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_umum_surat_masuk_skpd_tahun" ON "dt_umum_surat_masuk" USING btree ("skpd_id","tahun");--> statement-breakpoint
CREATE INDEX "idx_umum_surat_masuk_penomoran_id" ON "dt_umum_surat_masuk" USING btree ("penomoran_id");