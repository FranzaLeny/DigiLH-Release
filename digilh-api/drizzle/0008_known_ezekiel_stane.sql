CREATE INDEX "idx_umum_kop_surat_skpd_status" ON "dt_umum_kop_surat" USING btree ("skpd_id","status");--> statement-breakpoint
CREATE INDEX "idx_umum_kop_surat_status_default_created" ON "dt_umum_kop_surat" USING btree ("status","is_default","created_at");--> statement-breakpoint
CREATE INDEX "idx_umum_skpd_skpd_id" ON "dt_umum_skpd" USING btree ("skpd_id");