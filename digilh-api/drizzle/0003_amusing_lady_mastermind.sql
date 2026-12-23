WITH ranked AS (
	SELECT
		id,
		FIRST_VALUE(id) OVER (
			ORDER BY
				CASE WHEN nama = 'Nama Organisasi' THEN 1 ELSE 0 END ASC,
				(SELECT count(*) FROM "dt_sistem_sub_organisasi" s WHERE s.organisasi_id = "dt_sistem_organisasi".id) DESC,
				updated_at DESC,
				created_at ASC
		) AS keep_id
	FROM "dt_sistem_organisasi"
)
UPDATE "dt_sistem_sub_organisasi" s
SET organisasi_id = r.keep_id
FROM ranked r
WHERE s.organisasi_id = r.id AND r.id <> r.keep_id;
--> statement-breakpoint
WITH ranked AS (
	SELECT
		id,
		ROW_NUMBER() OVER (
			ORDER BY
				CASE WHEN nama = 'Nama Organisasi' THEN 1 ELSE 0 END ASC,
				(SELECT count(*) FROM "dt_sistem_sub_organisasi" s WHERE s.organisasi_id = "dt_sistem_organisasi".id) DESC,
				updated_at DESC,
				created_at ASC
		) AS rn
	FROM "dt_sistem_organisasi"
)
DELETE FROM "dt_sistem_organisasi"
WHERE id IN (SELECT id FROM ranked WHERE rn > 1);
--> statement-breakpoint
CREATE UNIQUE INDEX "uq_sistem_organisasi_singleton" ON "dt_sistem_organisasi" USING btree ((true));
