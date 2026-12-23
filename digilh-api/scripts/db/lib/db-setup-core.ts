import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

import { is } from 'drizzle-orm';
import { getTableConfig, PgTable } from 'drizzle-orm/pg-core';
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import type { Sql } from 'postgres';
import postgres from 'postgres';

import * as schema from '@modules/schema';

export interface SlugTableInfo {
	tableName: string;
	slugColumn: string;
}

/**
 * Mengambil daftar tabel dan nama kolom slug secara dinamis
 * langsung dari Drizzle Schema.
 * Jika tabel tidak memiliki kolom 'slug', maka otomatis diabaikan.
 */
export const getSlugTablesFromSchema = (): SlugTableInfo[] => {
	const result: SlugTableInfo[] = [];

	for (const value of Object.values(schema)) {
		if (is(value, PgTable)) {
			const config = getTableConfig(value);
			const slugCol = config.columns.find((col) => col.name === 'slug');

			// Jika tidak ada kolom slug, abaikan
			if (slugCol) {
				// Hindari duplikasi jika objek diekspor berulang
				if (!result.some((t) => t.tableName === config.name)) {
					result.push({ tableName: config.name, slugColumn: slugCol.name });
				}
			}
		}
	}

	return result;
};

/**
 * Menyiapkan ekstensi PostgreSQL (pg_trgm, btree_gist, uuid)
 * dan fungsi uuidv7() yang kompatibel untuk lokal (PG 18+) maupun Neon (PG 17).
 */
export const applyExtensions = async (sql: Sql): Promise<void> => {
	await sql`CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public`;
	await sql`CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA public`;

	try {
		await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public`;
	} catch {
		// Abaikan jika lingkungan cloud tidak mengizinkan uuid-ossp
	}

	try {
		await sql`CREATE EXTENSION IF NOT EXISTS pg_uuidv7 WITH SCHEMA public`;
	} catch {
		// Abaikan jika pg_uuidv7 tidak tersedia
	}

	// Cek apakah PostgreSQL sudah memiliki native pg_catalog.uuidv7() (PostgreSQL 18+)
	const nativeCheck = await sql<{ has_native: boolean }[]>`
		SELECT EXISTS (
			SELECT 1
			FROM pg_proc p
			JOIN pg_namespace n ON n.oid = p.pronamespace
			WHERE n.nspname = 'pg_catalog' AND p.proname = 'uuidv7'
		) AS has_native;
	`;

	if (nativeCheck[0]?.has_native) {
		// Pada PostgreSQL 18+, ubah semua DEFAULT public.uuidv7() (sisa dump Neon PG 17)
		// menjadi native pg_catalog.uuidv7() lalu hapus wrapper public.uuidv7() agar tidak shadowing
		await sql`
			DO $$
			DECLARE
				r RECORD;
			BEGIN
				FOR r IN (
					SELECT table_schema, table_name, column_name
					FROM information_schema.columns
					WHERE table_schema = 'public'
					  AND column_default LIKE '%public.uuidv7()%'
				) LOOP
					EXECUTE format(
						'ALTER TABLE %I.%I ALTER COLUMN %I SET DEFAULT pg_catalog.uuidv7()',
						r.table_schema,
						r.table_name,
						r.column_name
					);
				END LOOP;
			END $$;
		`;
		await sql`DROP FUNCTION IF EXISTS public.uuidv7()`;
		return;
	}

	// Fallback untuk PostgreSQL < 18 (misal Neon PG 17):
	// Gunakan pg_uuidv7 jika ada, atau generate RFC 9562 UUID v7 murni (bukan UUID v4)
	await sql`
		CREATE OR REPLACE FUNCTION public.uuidv7()
		RETURNS uuid
		LANGUAGE plpgsql
		AS $$
		DECLARE
			v_time_ms bigint;
			v_time_hex text;
			v_rand_hex text;
		BEGIN
			BEGIN
				RETURN public.uuid_generate_v7();
			EXCEPTION WHEN undefined_function THEN
				v_time_ms := floor(extract(epoch FROM clock_timestamp()) * 1000)::bigint;
				v_time_hex := lpad(to_hex(v_time_ms), 12, '0');
				v_rand_hex := replace(pg_catalog.gen_random_uuid()::text, '-', '');
				RETURN (
					substr(v_time_hex, 1, 8) || '-' ||
					substr(v_time_hex, 9, 4) || '-' ||
					'7' || substr(v_rand_hex, 14, 3) || '-' ||
					substr(v_rand_hex, 17, 4) || '-' ||
					substr(v_rand_hex, 21, 12)
				)::uuid;
			END;
		END;
		$$;
	`;
};

/**
 * Menyiapkan exclusion constraint untuk presensi pengaturan
 * (nama tabel diambil langsung dari skema Drizzle).
 */
export const applyCustomConstraints = async (sql: Sql): Promise<void> => {
	const tableName = getTableConfig(schema.presensiPengaturan).name;
	const { skpdId, tanggalMulai, tanggalBerakhir, status } = schema.presensiPengaturan;

	const tableCheck = await sql<{ exists: boolean }[]>`
		SELECT EXISTS (
			SELECT 1 FROM information_schema.tables 
			WHERE table_schema = 'public' 
			  AND table_name = ${tableName}
		) as "exists";
	`;

	if (!tableCheck[0]?.exists) {
		return;
	}

	await sql.unsafe(`
		ALTER TABLE "${tableName}"
		DROP CONSTRAINT IF EXISTS excl_presensi_pengaturan_tanggal_no_overlap;

		ALTER TABLE "${tableName}"
		ADD CONSTRAINT excl_presensi_pengaturan_tanggal_no_overlap
		EXCLUDE USING gist (
			"${skpdId.name}" WITH =,
			daterange("${tanggalMulai.name}", "${tanggalBerakhir.name}", '[]') WITH &&
		) WHERE ("${status.name}" != 0);
	`);
};

/**
 * Membuat fungsi dinamis PL/pgSQL untuk collision slug
 * dan memasang triggernya ke seluruh tabel yang memiliki kolom slug di Drizzle schema.
 */
export const applySlugCollisionTrigger = async (sql: Sql): Promise<SlugTableInfo[]> => {
	// 1. Buat / update fungsi dinamis penanganan collision slug
	await sql`
		CREATE OR REPLACE FUNCTION handle_dynamic_slug_collision()
		RETURNS TRIGGER AS $$
		DECLARE
			base_slug TEXT := NEW.slug;
			counter INT := 1;
			is_exists BOOLEAN;
		BEGIN
			-- Lewatkan jika slug kosong atau null
			IF NEW.slug IS NULL OR TRIM(NEW.slug) = '' THEN
				RETURN NEW;
			END IF;

			LOOP
				-- Query dinamis berdasarkan tabel yang memanggil trigger (TG_TABLE_NAME)
				EXECUTE format(
					'SELECT EXISTS (SELECT 1 FROM %I WHERE slug = $1 AND id IS DISTINCT FROM $2)', 
					TG_TABLE_NAME
				)
				INTO is_exists
				USING NEW.slug, NEW.id;

				EXIT WHEN NOT is_exists;

				NEW.slug := base_slug || '-' || counter;
				counter := counter + 1;
			END LOOP;

			RETURN NEW;
		END;
		$$ LANGUAGE plpgsql;
	`;

	// 2. Ambil tabel & kolom HANYA dari Drizzle schema
	const schemaSlugTables = getSlugTablesFromSchema();
	const attachedTables: SlugTableInfo[] = [];

	// 3. Pasang trigger ke tabel yang terverifikasi ada di database
	for (const item of schemaSlugTables) {
		const existsCheck = await sql<{ exists: boolean }[]>`
			SELECT EXISTS (
				SELECT 1 FROM information_schema.tables 
				WHERE table_schema = 'public' 
				  AND table_name = ${item.tableName}
			) as "exists";
		`;

		if (existsCheck[0]?.exists) {
			const triggerName = `trg_${item.tableName}_${item.slugColumn}`;
			await sql.unsafe(`
				DROP TRIGGER IF EXISTS "${triggerName}" ON "${item.tableName}";
				CREATE TRIGGER "${triggerName}"
				BEFORE INSERT OR UPDATE OF "${item.slugColumn}" ON "${item.tableName}"
				FOR EACH ROW EXECUTE FUNCTION handle_dynamic_slug_collision();
			`);
			attachedTables.push(item);
		}
	}

	return attachedTables;
};

export interface SetupDatabaseOptions {
	schema?: 'push' | 'migrate' | 'none';
	verbose?: boolean;
	createDbIfNotExists?: boolean;
	defaultDbUrl?: string;
}

/**
 * Menjalankan inisialisasi penuh pada target database URL.
 */
export const setupDatabaseByUrl = async (
	dbUrl: string,
	options: SetupDatabaseOptions = {}
): Promise<void> => {
	const { schema = 'none', verbose = true, createDbIfNotExists = false, defaultDbUrl } = options;

	const log = (msg: string) => {
		if (verbose) {
			console.info(msg);
		}
	};

	if (!dbUrl?.trim()) {
		throw new Error('Parameter dbUrl (--db) wajib diisi untuk menjalankan setup database');
	}

	// 1. Buat database jika diminta (umumnya untuk lokal)
	if (createDbIfNotExists) {
		if (!defaultDbUrl) {
			throw new Error(
				'Parameter defaultDbUrl (--dbDefaultUrl) belum ditentukan untuk membuat database baru'
			);
		}
		const parsedUrl = new URL(dbUrl);
		const targetDbName = parsedUrl.pathname.replace(/^\//, '');

		if (targetDbName && targetDbName !== 'postgres') {
			log(`1. Memastikan database "${targetDbName}" tersedia...`);
			const defaultSql = postgres(defaultDbUrl, { max: 1, onnotice: () => {} });
			try {
				await defaultSql.unsafe(`CREATE DATABASE "${targetDbName}"`);
				log(`   ✅ Berhasil membuat database "${targetDbName}".`);
			} catch (err: any) {
				if (err?.message?.includes('already exists')) {
					log(`   ✅ Database "${targetDbName}" sudah ada.`);
				} else {
					console.warn(
						`   ⚠️ Lewati pembuatan database (mungkin sudah ada atau bukan superuser): ${err?.message}`
					);
				}
			} finally {
				await defaultSql.end();
			}
		}
	}

	// 2. Hubungkan ke target database
	const targetSql = postgres(dbUrl, { max: 1, onnotice: () => {} });
	try {
		await targetSql`SET search_path TO public`;
		log('2. Mengaktifkan ekstensi (pg_trgm, btree_gist, uuidv7)...');
		await applyExtensions(targetSql);
		log('   ✅ Ekstensi dan fungsi uuidv7() siap.');

		// 3. Sinkronkan skema jika diminta
		if (schema === 'push') {
			log('3. Menyinkronkan skema database (drizzle-kit push)...');
			const apiRoot = resolve(import.meta.dir, '../../..');
			const childEnv: NodeJS.ProcessEnv = { ...process.env, DRIZZLE_DATABASE_URL: dbUrl };
			delete childEnv.DATABASE_URL;
			execSync('bunx drizzle-kit push --force', { cwd: apiRoot, env: childEnv, stdio: 'inherit' });
			log('   ✅ Skema database berhasil disinkronkan.');
		} else if (schema === 'migrate') {
			log('3. Menyinkronkan skema database (drizzle-kit migrate)...');
			const migrationsFolder = resolve(import.meta.dir, '../../../drizzle');
			await migrate(drizzle(targetSql), { migrationsFolder });
			log('   ✅ Skema database berhasil dimigrasi.');
		}

		// 4. Exclusion constraint
		log('4. Memasang constraint kustom (presensi pengaturan)...');
		await applyCustomConstraints(targetSql);
		log('   ✅ Exclusion constraint presensi siap.');

		// 5. Dynamic slug collision trigger
		log('5. Memasang trigger slug dinamis dari Drizzle schema...');
		const updatedTables = await applySlugCollisionTrigger(targetSql);
		log(`   ✅ Trigger slug aktif pada ${updatedTables.length} tabel:`);
		for (const tbl of updatedTables) {
			log(`      - ${tbl.tableName} (kolom: ${tbl.slugColumn})`);
		}
	} finally {
		await targetSql.end();
	}
};
