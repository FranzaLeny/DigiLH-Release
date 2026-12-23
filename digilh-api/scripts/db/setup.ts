import { setupDatabaseByUrl } from './lib/db-setup-core';

const MANAGED_CLOUD_HOSTS = [
	'neon.tech',
	'db.prisma.io',
	'supabase.co',
	'pooler.supabase.com',
	'rds.amazonaws.com'
] as const;

const stripQuotes = (value: string): string => {
	const trimmed = value.trim();
	if (
		(trimmed.startsWith('"') && trimmed.endsWith('"')) ||
		(trimmed.startsWith("'") && trimmed.endsWith("'"))
	) {
		return trimmed.slice(1, -1).trim();
	}
	return trimmed;
};

const readFlagValue = (args: readonly string[], flagName: string): string | undefined => {
	for (let i = 0; i < args.length; i++) {
		const arg = args[i];
		if (!arg) continue;
		if (arg.startsWith(`${flagName}=`)) {
			return stripQuotes(arg.slice(flagName.length + 1));
		}
		if (arg === flagName && i + 1 < args.length) {
			const next = args[i + 1];
			if (next && !next.startsWith('--')) {
				return stripQuotes(next);
			}
		}
	}
	return undefined;
};

const maskDbUrl = (rawUrl: string): string => {
	try {
		const parsed = new URL(rawUrl);
		const dbName = parsed.pathname.replace(/^\//, '');
		return `${parsed.protocol}//${parsed.hostname}${parsed.port ? `:${parsed.port}` : ''}/${dbName}`;
	} catch {
		return '<redacted-db-url>';
	}
};

const validatePgUrl = (rawUrl: string, flagName: string): URL => {
	let parsed: URL;
	try {
		parsed = new URL(rawUrl);
	} catch {
		console.error(`❌ Error: Format URL pada ${flagName} tidak valid.`);
		process.exit(1);
	}
	if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
		console.error(
			`❌ Error: Protokol ${flagName} tidak valid ("${parsed.protocol}"). Gunakan "postgres://" atau "postgresql://".`
		);
		process.exit(1);
	}
	if (!parsed.pathname.replace(/^\//, '')) {
		console.error(`❌ Error: Nama database belum dicantumkan pada ${flagName}.`);
		process.exit(1);
	}
	return parsed;
};

const isManagedCloudUrl = (url: string): boolean => {
	const lower = url.toLowerCase();
	return MANAGED_CLOUD_HOSTS.some((host) => lower.includes(host));
};

const printUsage = (): void => {
	console.info(`Inisialisasi Database DigiLH (Ekstensi, Migrasi Skema, Constraint & Slug Triggers)

Catatan Keamanan:
  Perintah ini TIDAK membaca variabel lingkungan (.env). Seluruh koneksi wajib dikirim melalui argumen CLI.

Penggunaan:
  bun run db:setup --db="<postgresql_url>" [--dbDefaultUrl="<postgresql_admin_url>"] [opsi]

Argumen:
  --db="<url>"             (Wajib) URL database target yang akan disiapkan
  --dbDefaultUrl="<url>"   (Opsional) URL database admin/default (misal /postgres) untuk membuat DB baru jika belum ada
  --push                   Sinkronkan skema dengan drizzle-kit push (default: migrate)
  --only-triggers          Hanya pasang ekstensi, constraint, dan trigger tanpa migrasi skema
  --schema=<mode>          Pilih mode skema eksplisit: migrate | push | none
  --help, -h               Tampilkan bantuan ini`);
};

export const runSetup = async (
	rawArgs: readonly string[] = process.argv.slice(2)
): Promise<void> => {
	if (rawArgs.includes('--help') || rawArgs.includes('-h')) {
		printUsage();
		return;
	}

	const dbUrl = readFlagValue(rawArgs, '--db');
	if (!dbUrl) {
		console.error(
			'❌ Error: Argumen --db="<postgresql_url>" wajib dikirimkan (tidak membaca .env)!\n'
		);
		printUsage();
		process.exit(1);
	}
	validatePgUrl(dbUrl, '--db');

	const defaultDbUrl = readFlagValue(rawArgs, '--dbDefaultUrl');
	if (defaultDbUrl) {
		validatePgUrl(defaultDbUrl, '--dbDefaultUrl');
	}

	const explicitSchema = readFlagValue(rawArgs, '--schema');
	let schema: 'push' | 'migrate' | 'none' = 'migrate';
	if (explicitSchema) {
		if (explicitSchema !== 'push' && explicitSchema !== 'migrate' && explicitSchema !== 'none') {
			console.error(
				`❌ Error: Nilai --schema="${explicitSchema}" tidak valid (gunakan migrate | push | none).`
			);
			process.exit(1);
		}
		schema = explicitSchema;
	} else if (rawArgs.includes('--only-triggers')) {
		schema = 'none';
	} else if (rawArgs.includes('--push')) {
		schema = 'push';
	}

	const isCloud = isManagedCloudUrl(dbUrl);
	const createDbIfNotExists = Boolean(defaultDbUrl) && !isCloud;

	console.info('\n=============================================================');
	console.info('🚀 Database Initialization (Extensions, Constraints & Slugs)');
	console.info(`   Target DB      : ${maskDbUrl(dbUrl)}`);
	console.info(`   Schema Mode    : ${schema}`);
	console.info(
		`   Create If New  : ${createDbIfNotExists ? `ya (via ${maskDbUrl(defaultDbUrl!)})` : 'tidak'}`
	);
	console.info('=============================================================\n');

	await setupDatabaseByUrl(dbUrl, {
		schema,
		createDbIfNotExists,
		defaultDbUrl: createDbIfNotExists ? defaultDbUrl : undefined
	});

	console.info('\n✨ Setup database selesai dengan sukses!');
};

if (import.meta.main) {
	await runSetup();
}
