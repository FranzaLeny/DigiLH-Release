CREATE TABLE "dt_umum_nota_dinas_pd" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"surat_keluar_id" uuid,
	"skpd_id" uuid NOT NULL,
	"penomoran_id" uuid NOT NULL,
	"klasifikasi_id" uuid NOT NULL,
	"kop_surat_id" uuid,
	"nama_skpd" varchar(255) NOT NULL,
	"tahun" integer NOT NULL,
	"tanggal" date,
	"no_template" varchar(127),
	"no_urut" integer DEFAULT 0 NOT NULL,
	"tujuan_surat" varchar(511)[] NOT NULL,
	"tembusan" varchar(511)[] NOT NULL,
	"perihal" varchar(511) NOT NULL,
	"isi_ringkas" varchar(511) NOT NULL,
	"keterangan" varchar(255),
	"status" smallint DEFAULT 0 NOT NULL,
	"dasar" text[] NOT NULL,
	"kode_kegiatan" varchar(63),
	"nama_kegiatan" varchar(511),
	"kode_sub_giat" varchar(63),
	"nama_sub_giat" varchar(511),
	"latar_belakang_kinerja" text NOT NULL,
	"latar_belakang_masalah" text NOT NULL,
	"hasil_diharapkan" text[] NOT NULL,
	"pernyataan_dana" text NOT NULL,
	"tanggal_berangkat" date NOT NULL,
	"tanggal_pulang" date NOT NULL,
	"jumlah_hari" integer NOT NULL,
	"tempat_tujuan" varchar(255) NOT NULL,
	"maksud_pd" text NOT NULL,
	"sub_bl_id" uuid,
	"akun_id" uuid,
	"pembebanan_kegiatan" varchar(511),
	"sumber_dana" varchar(255),
	"kode_rekening" varchar(63),
	"tempat_ttd" varchar(127) NOT NULL,
	"pegawai_ttd_id" uuid,
	"nama_ttd" varchar(127) NOT NULL,
	"jabatan_ttd" varchar(255),
	"pangkat_ttd" varchar(127),
	"nip_ttd" varchar(31),
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_nota_dinas_pd_pelaksana" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nota_dinas_pd_id" uuid NOT NULL,
	"nomor_urut" integer DEFAULT 1 NOT NULL,
	"eselon" integer DEFAULT 6 NOT NULL,
	"pegawai_id" uuid,
	"nama" varchar(127) NOT NULL,
	"nip" varchar(31),
	"pangkat_gol" varchar(63),
	"jabatan" varchar(255) NOT NULL,
	"unit_kerja" varchar(255) NOT NULL,
	"tanggal_lahir" date,
	"jenis_pegawai" "jenis_pegawai_enum" NOT NULL,
	"keterangan" varchar(511),
	"is_pengikut" smallint DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "dt_umum_nota_dinas_pd" ADD CONSTRAINT "fk_umum_nota_dinas_pd_surat_keluar_id" FOREIGN KEY ("surat_keluar_id") REFERENCES "public"."dt_umum_surat_keluar"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_nota_dinas_pd" ADD CONSTRAINT "fk_umum_nota_dinas_pd_skpd_id" FOREIGN KEY ("skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_nota_dinas_pd" ADD CONSTRAINT "fk_umum_nota_dinas_pd_penomoran_id" FOREIGN KEY ("penomoran_id") REFERENCES "public"."dt_umum_penomoran"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_nota_dinas_pd" ADD CONSTRAINT "fk_umum_nota_dinas_pd_klasifikasi_id" FOREIGN KEY ("klasifikasi_id") REFERENCES "public"."dt_umum_surat_klasifikasi"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_nota_dinas_pd" ADD CONSTRAINT "fk_umum_nota_dinas_pd_kop_surat_id" FOREIGN KEY ("kop_surat_id") REFERENCES "public"."dt_umum_kop_surat"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_nota_dinas_pd" ADD CONSTRAINT "fk_umum_nota_dinas_pd_pegawai_ttd_id" FOREIGN KEY ("pegawai_ttd_id") REFERENCES "public"."dt_umum_pegawai"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_nota_dinas_pd" ADD CONSTRAINT "fk_umum_nota_dinas_pd_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_nota_dinas_pd" ADD CONSTRAINT "fk_umum_nota_dinas_pd_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_nota_dinas_pd_pelaksana" ADD CONSTRAINT "fk_umum_nota_dinas_pd_pelaksana_nota_id" FOREIGN KEY ("nota_dinas_pd_id") REFERENCES "public"."dt_umum_nota_dinas_pd"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_nota_dinas_pd_pelaksana" ADD CONSTRAINT "fk_umum_nota_dinas_pd_pelaksana_pegawai_id" FOREIGN KEY ("pegawai_id") REFERENCES "public"."dt_umum_pegawai"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_nota_dinas_pd_pelaksana" ADD CONSTRAINT "fk_umum_nota_dinas_pd_pelaksana_pangkat_gol" FOREIGN KEY ("pangkat_gol") REFERENCES "public"."dt_umum_pangkat_golongan"("kode") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_umum_nota_dinas_pd_surat_keluar_id" ON "dt_umum_nota_dinas_pd" USING btree ("surat_keluar_id");--> statement-breakpoint
CREATE INDEX "idx_umum_nota_dinas_pd_search" ON "dt_umum_nota_dinas_pd" USING gin ((coalesce("perihal", '') || ' ' || coalesce("nama_kegiatan", '') || ' ' || coalesce("nama_sub_giat", '') || ' ' || coalesce("nama_skpd", '') || ' ' || coalesce("no_template", '') || ' ' || coalesce("tempat_tujuan", '') || ' ' || coalesce("maksud_pd", '')) gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_umum_nota_dinas_pd_skpd_tahun_status" ON "dt_umum_nota_dinas_pd" USING btree ("skpd_id","tahun","status");--> statement-breakpoint
CREATE INDEX "idx_umum_nota_dinas_pd_penomoran_id" ON "dt_umum_nota_dinas_pd" USING btree ("penomoran_id");--> statement-breakpoint
CREATE INDEX "idx_umum_nota_dinas_pd_pelaksana_nota_id" ON "dt_umum_nota_dinas_pd_pelaksana" USING btree ("nota_dinas_pd_id");