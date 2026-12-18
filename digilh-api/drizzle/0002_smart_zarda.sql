CREATE TABLE "dt_umum_surat_pengantar" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"surat_keluar_id" uuid,
	"skpd_id" uuid NOT NULL,
	"penomoran_id" uuid NOT NULL,
	"klasifikasi_id" uuid NOT NULL,
	"kop_surat_id" uuid,
	"nama_skpd" varchar(255) NOT NULL,
	"tanggal" varchar(31) NOT NULL,
	"no_template" varchar(127),
	"no_urut" integer DEFAULT 0 NOT NULL,
	"tujuan" varchar(511)[] NOT NULL,
	"tempat_tujuan" varchar(255),
	"tembusan" varchar(511)[] NOT NULL,
	"perihal" varchar(511) NOT NULL,
	"isi_ringkas" varchar(511) NOT NULL,
	"sifat" varchar(63) NOT NULL,
	"tahun" integer NOT NULL,
	"keterangan" varchar(255),
	"pegawai_ttd_id" uuid,
	"nama_ttd" varchar(127) NOT NULL,
	"jabatan_ttd" varchar(255),
	"pangkat_ttd" varchar(127),
	"nip_ttd" varchar(31),
	"tempat_ttd" varchar(127) NOT NULL,
	"tanggal_terima" date,
	"nama_penerima" varchar(127),
	"jabatan_penerima" varchar(255),
	"nip_penerima" varchar(31),
	"kontak_penerima" varchar(63),
	"catatan_terima" varchar(511),
	"status" smallint DEFAULT 0 NOT NULL,
	"created_by" uuid NOT NULL,
	"updated_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dt_umum_surat_pengantar_item" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"surat_pengantar_id" uuid NOT NULL,
	"nomor_urut" integer DEFAULT 1 NOT NULL,
	"uraian" varchar(511) NOT NULL,
	"banyaknya" varchar(127) NOT NULL,
	"keterangan" varchar(511)
);
--> statement-breakpoint
ALTER TABLE "dt_umum_surat_pengantar" ADD CONSTRAINT "fk_umum_surat_pengantar_surat_keluar_id" FOREIGN KEY ("surat_keluar_id") REFERENCES "public"."dt_umum_surat_keluar"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_pengantar" ADD CONSTRAINT "fk_umum_surat_pengantar_skpd_id" FOREIGN KEY ("skpd_id") REFERENCES "public"."dt_umum_skpd"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_pengantar" ADD CONSTRAINT "fk_umum_surat_pengantar_penomoran_id" FOREIGN KEY ("penomoran_id") REFERENCES "public"."dt_umum_penomoran"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_pengantar" ADD CONSTRAINT "fk_umum_surat_pengantar_klasifikasi_id" FOREIGN KEY ("klasifikasi_id") REFERENCES "public"."dt_umum_surat_klasifikasi"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_pengantar" ADD CONSTRAINT "fk_umum_surat_pengantar_kop_surat_id" FOREIGN KEY ("kop_surat_id") REFERENCES "public"."dt_umum_kop_surat"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_pengantar" ADD CONSTRAINT "fk_umum_surat_pengantar_pegawai_ttd_id" FOREIGN KEY ("pegawai_ttd_id") REFERENCES "public"."dt_umum_pegawai"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_pengantar" ADD CONSTRAINT "fk_umum_surat_pengantar_created_by" FOREIGN KEY ("created_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_pengantar" ADD CONSTRAINT "fk_umum_surat_pengantar_updated_by" FOREIGN KEY ("updated_by") REFERENCES "public"."dt_auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_pengantar_item" ADD CONSTRAINT "fk_umum_surat_pengantar_item_parent_id" FOREIGN KEY ("surat_pengantar_id") REFERENCES "public"."dt_umum_surat_pengantar"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_umum_surat_pengantar_surat_keluar_id" ON "dt_umum_surat_pengantar" USING btree ("surat_keluar_id");--> statement-breakpoint
CREATE INDEX "idx_umum_surat_pengantar_search" ON "dt_umum_surat_pengantar" USING gin ((coalesce("perihal", '') || ' ' || coalesce("nama_skpd", '') || ' ' || coalesce("tempat_tujuan", '') || ' ' || coalesce("no_template", '')) gin_trgm_ops);--> statement-breakpoint
CREATE INDEX "idx_umum_surat_pengantar_skpd_tahun_status" ON "dt_umum_surat_pengantar" USING btree ("skpd_id","tahun","status");--> statement-breakpoint
CREATE INDEX "idx_umum_surat_pengantar_penomoran_id" ON "dt_umum_surat_pengantar" USING btree ("penomoran_id");--> statement-breakpoint
CREATE INDEX "idx_umum_surat_pengantar_item_parent" ON "dt_umum_surat_pengantar_item" USING btree ("surat_pengantar_id","nomor_urut");