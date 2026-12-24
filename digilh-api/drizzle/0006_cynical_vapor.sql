ALTER TABLE "dt_umum_nota_dinas_pd" ADD COLUMN "perjalanan_dinas_id" uuid;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas" ADD COLUMN "nota_dinas_pd_id" uuid;--> statement-breakpoint
ALTER TABLE "dt_umum_surat_perjalanan_dinas" ADD CONSTRAINT "fk_umum_surat_perjalanan_dinas_nota_dinas_pd_id" FOREIGN KEY ("nota_dinas_pd_id") REFERENCES "public"."dt_umum_nota_dinas_pd"("id") ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_umum_nota_dinas_pd_perjalanan_dinas_id" ON "dt_umum_nota_dinas_pd" USING btree ("perjalanan_dinas_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_umum_pd_nota_dinas_pd_id" ON "dt_umum_surat_perjalanan_dinas" USING btree ("nota_dinas_pd_id");