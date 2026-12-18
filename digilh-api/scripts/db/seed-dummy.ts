import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawn } from 'bun';

import dotenv from 'dotenv';
import postgres from 'postgres';

import { setupDatabaseByUrl } from './lib/db-setup-core';

const env = process.env.NODE_ENV || 'development';
const apiRoot = resolve(import.meta.dir, '../..');

dotenv.config({ path: resolve(apiRoot, `.env.${env}.local`) });
dotenv.config({ path: resolve(apiRoot, `.env.${env}`) });
dotenv.config({ path: resolve(apiRoot, '.env.local') });
dotenv.config({ path: resolve(apiRoot, '.env') });

const DUMMY_SQL_PATH = resolve(import.meta.dir, 'data', 'dummy-staging-data-only.sql');

const maskDbUrl = (rawUrl: string): string => {
	try {
		const parsed = new URL(rawUrl);
		const dbName = parsed.pathname.replace(/^\//, '');
		return `${parsed.protocol}//${parsed.hostname}${parsed.port ? `:${parsed.port}` : ''}/${dbName}`;
	} catch {
		return '<redacted-db-url>';
	}
};

const resolvePgBin = (binName: 'psql' | 'pg_dump'): string => {
	const candidates = [
		resolve(apiRoot, `../digilh-infra/postgres/pgsql/bin/${binName}.exe`),
		resolve(apiRoot, `../digilh-infra/postgres/bin/${binName}.exe`)
	];
	for (const bin of candidates) {
		if (existsSync(bin)) return bin;
	}
	if (spawnSync(binName, ['--version'], { stdio: 'ignore' }).status === 0) {
		return binName;
	}
	throw new Error(`${binName} tidak ditemukan di digilh-infra/postgres atau PATH lokal.`);
};

const getValidatedDemoDbUrl = (): string => {
	const demoUrl = process.env.DEMO_DATABASE_URL?.trim();
	if (!demoUrl) {
		console.error('❌ Error: DEMO_DATABASE_URL belum disetel di .env digilh-api.');
		process.exit(1);
	}

	const parsed = new URL(demoUrl);
	if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
		console.error(
			`❌ Error: Protokol DEMO_DATABASE_URL tidak valid ("${parsed.protocol}"). Gunakan "postgres://" atau "postgresql://".`
		);
		process.exit(1);
	}
	const dbName = parsed.pathname.replace(/^\//, '');
	if (/\bprod(uction)?\b/i.test(dbName)) {
		console.error(`❌ Error: Nama database "${dbName}" terdeteksi sebagai production.`);
		process.exit(1);
	}

	return demoUrl;
};

const truncatePublicTables = async (dbUrl: string) => {
	const sql = postgres(dbUrl, { max: 1 });
	try {
		const tables = await sql<{ tablename: string }[]>`
			SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename
		`;
		if (tables.length === 0) return;
		const tableList = tables.map((t) => `"public"."${t.tablename}"`).join(', ');
		await sql.unsafe(`TRUNCATE TABLE ${tableList} RESTART IDENTITY CASCADE`);
		console.info(`   🧹 ${tables.length} tabel di-reset (TRUNCATE CASCADE).`);
	} finally {
		await sql.end();
	}
};

const isManagedCloudUrl = (url: string): boolean => {
	const lower = url.toLowerCase();
	return lower.includes('neon.tech') || lower.includes('db.prisma.io');
};

const runSeed = async (demoUrl: string) => {
	if (!existsSync(DUMMY_SQL_PATH)) {
		console.error(`❌ File SQL dummy tidak ditemukan: ${DUMMY_SQL_PATH}`);
		process.exit(1);
	}

	const psqlBin = resolvePgBin('psql');
	console.info(
		`📥 Migrasi, reset & seed dummy data ke DEMO_DATABASE_URL (${maskDbUrl(demoUrl)})...`
	);

	const isCloud = isManagedCloudUrl(demoUrl);
	const defaultDbUrl = process.env.DEFAULT_DATABASE_URL?.trim();

	await truncatePublicTables(demoUrl);
	await setupDatabaseByUrl(demoUrl, {
		schema: 'migrate',
		createDbIfNotExists: !isCloud && Boolean(defaultDbUrl),
		defaultDbUrl: isCloud ? undefined : defaultDbUrl
	});
	const proc = spawn([psqlBin, '-v', 'ON_ERROR_STOP=1', demoUrl], {
		stdin: Bun.file(DUMMY_SQL_PATH),
		stdout: 'ignore',
		stderr: 'pipe'
	});

	const [stderrText, exitCode] = await Promise.all([new Response(proc.stderr).text(), proc.exited]);

	if (exitCode !== 0) {
		console.error(`❌ Seed gagal:\n${stderrText.trim()}`);
		process.exit(exitCode);
	}

	console.info(`✅ Seed dummy data selesai (${maskDbUrl(demoUrl)}).`);
};

const runBackup = async (demoUrl: string) => {
	const pgDumpBin = resolvePgBin('pg_dump');
	mkdirSync(dirname(DUMMY_SQL_PATH), { recursive: true });

	console.info(`📡 Backup data-only dari DEMO_DATABASE_URL (${maskDbUrl(demoUrl)})...`);

	const proc = spawn(
		[
			pgDumpBin,
			'--no-owner',
			'--no-privileges',
			'--schema=public',
			'--data-only',
			'--disable-triggers',
			demoUrl
		],
		{ stdout: 'pipe', stderr: 'pipe' }
	);

	const [stdoutText, stderrText, exitCode] = await Promise.all([
		new Response(proc.stdout).text(),
		new Response(proc.stderr).text(),
		proc.exited
	]);

	if (exitCode !== 0) {
		console.error(`❌ Backup gagal:\n${stderrText.trim()}`);
		process.exit(exitCode);
	}

	await Bun.write(DUMMY_SQL_PATH, stdoutText);
	const sizeKb = (Buffer.byteLength(stdoutText, 'utf-8') / 1024).toFixed(2);
	console.info(`✅ Backup dummy tersimpan (${sizeKb} KB): ${DUMMY_SQL_PATH}`);
};

const main = async () => {
	const args = process.argv.slice(2);
	if (args.length !== 1 || (args[0] !== '--seed' && args[0] !== '--backup')) {
		console.info('Usage: bun db seed-dummy <--seed | --backup>');
		process.exit(1);
	}

	const demoUrl = getValidatedDemoDbUrl();
	if (args[0] === '--seed') {
		await runSeed(demoUrl);
		return;
	}

	await runBackup(demoUrl);
};

main().catch((err) => {
	const msg = err instanceof Error ? err.message : String(err);
	console.error('❌ Terjadi kesalahan:', msg);
	if (msg.includes('ECONNREFUSED')) {
		console.info(
			'💡 PostgreSQL lokal tidak aktif. Jalankan dari root monorepo: .\\digilh-infra\\postgres-ctl.ps1 start (lihat digilh-infra/README.md).'
		);
	}
	process.exit(1);
});
