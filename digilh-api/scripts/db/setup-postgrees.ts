import dotenv from 'dotenv';

import { setupDatabaseByUrl } from './lib/db-setup-core';

dotenv.config();

const DEFAULT_DATABASE_URL = process.env.DEFAULT_DATABASE_URL;
const DATABASE_URL = process.env.DATABASE_URL;
const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;

const isManagedCloudUrl = (url: string): boolean => {
	const lower = url.toLowerCase();
	return lower.includes('neon.tech') || lower.includes('db.prisma.io');
};

export const runSetup = async (): Promise<void> => {
	const args = process.argv.slice(2);
	const targetArg = args.find((arg) => arg.startsWith('--target='));
	const isForceArg = args.includes('--push');
	const defaultTarget = process.env.NODE_ENV === 'test' ? 'test' : '';
	const target = targetArg ? targetArg.split('=')[1] : defaultTarget;

	const onlyTriggers = args.includes('--only-triggers');
	const schema: 'push' | 'migrate' | 'none' = onlyTriggers
		? 'none'
		: isForceArg
			? 'push'
			: 'migrate';

	console.info('\n=============================================================');
	console.info('🚀 Database Initialization (Extensions, Constraints & Slugs)');
	console.info(`   Target: ${target} |  Schema: ${schema}`);
	console.info(`   Target DB_UR: ${DATABASE_URL}`);
	console.info('=============================================================\n');

	const setupPrimaryDb = async (url: string): Promise<void> => {
		const isCloud = isManagedCloudUrl(url);
		if (!isCloud && !DEFAULT_DATABASE_URL) {
			console.error('❌ Error: DEFAULT_DATABASE_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		console.info(
			isCloud
				? '▶ Menyiapkan Database Cloud (Managed)...'
				: '▶ Menyiapkan Database Development (Local)...'
		);
		await setupDatabaseByUrl(url, {
			schema,
			createDbIfNotExists: !isCloud,
			defaultDbUrl: isCloud ? undefined : DEFAULT_DATABASE_URL
		});
	};

	if (target === 'test') {
		if (!TEST_DATABASE_URL) {
			console.error('❌ Error: TEST_DATABASE_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		if (!DEFAULT_DATABASE_URL) {
			console.error('❌ Error: DEFAULT_DATABASE_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		console.info('▶ Menyiapkan Database Testing (Local)...');
		await setupDatabaseByUrl(TEST_DATABASE_URL, {
			schema,
			createDbIfNotExists: true,
			defaultDbUrl: DEFAULT_DATABASE_URL
		});
	} else if (target === 'dev') {
		if (!DATABASE_URL) {
			console.error('❌ Error: DATABASE_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await setupPrimaryDb(DATABASE_URL);
	} else {
		console.error(`❌ Target "${target}" tidak valid! Gunakan:   --target=test | dev`);
		process.exit(1);
	}

	console.info('\n✨ Setup database selesai dengan sukses!');
};

await runSetup();
