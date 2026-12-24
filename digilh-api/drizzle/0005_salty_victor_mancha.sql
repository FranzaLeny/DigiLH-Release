ALTER TABLE "dt_layanan_dokumen_publik" ALTER COLUMN "file_tipe" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "dt_layanan_dokumen_publik" ALTER COLUMN "file_tipe" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "dt_layanan_dokumen_publik" ALTER COLUMN "file_ukuran" DROP NOT NULL;