import dotenv from 'dotenv';

import { seedDokumenPublikForDb } from './seed-dokumen-publik';
import { seedFaqForDb } from './seed-faq';
import { seedKinerjaForDb } from './seed-kinerja';
import { seedLayananPublikForDb } from './seed-layanan-publik';
import { seedOrganisasiForDb } from './seed-organisasi';
import { seedProgramForDb } from './seed-program';

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;
const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL;

const seedAllPortalModulesForDb = async (dbUrl: string, name: string): Promise<void> => {
	console.info(`\n-------------------------------------------------------------`);
	console.info(`🚀 Menjalankan Seluruh Seeder Portal pada: ${name}`);
	console.info(`-------------------------------------------------------------\n`);

	await seedOrganisasiForDb(dbUrl, name);
	console.info('');
	await seedKinerjaForDb(dbUrl, name);
	console.info('');
	await seedProgramForDb(dbUrl, name);
	console.info('');
	await seedLayananPublikForDb(dbUrl, name);
	console.info('');
	await seedFaqForDb(dbUrl, name);
	console.info('');
	await seedDokumenPublikForDb(dbUrl, name);
};

export const runSeedPortal = async (): Promise<void> => {
	const args = process.argv.slice(2);
	const targetArg = args.find((arg) => arg.startsWith('--target='));
	const target = targetArg
		? targetArg.split('=')[1]
		: process.env.NODE_ENV === 'test'
			? 'test'
			: 'dev';

	console.info('\n=============================================================');
	console.info('🌱 Seeding Data Portal DLH (Organisasi, Kinerja, Layanan, FAQ, Dokumen)');
	console.info(`   Target: ${target}`);
	console.info('=============================================================');

	if (target === 'dev') {
		if (!DATABASE_URL) {
			console.error('❌ Error: DATABASE_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedAllPortalModulesForDb(
			DATABASE_URL,
			DATABASE_URL?.toLowerCase().includes('neon.tech') ||
				DATABASE_URL?.toLowerCase().includes('db.prisma.io')
				? 'Cloud (Managed)'
				: 'Development (Local)'
		);
	} else if (target === 'test') {
		if (!TEST_DATABASE_URL) {
			console.error('❌ Error: TEST_DATABASE_URL belum disetel di variabel lingkungan (.env)!');
			process.exit(1);
		}
		await seedAllPortalModulesForDb(TEST_DATABASE_URL, 'Testing (Local)');
	} else if (target === 'all') {
		if (DATABASE_URL)
			await seedAllPortalModulesForDb(
				DATABASE_URL,
				DATABASE_URL?.toLowerCase().includes('neon.tech') ||
					DATABASE_URL?.toLowerCase().includes('db.prisma.io')
					? 'Cloud (Managed)'
					: 'Development (Local)'
			);
		if (TEST_DATABASE_URL) await seedAllPortalModulesForDb(TEST_DATABASE_URL, 'Testing (Local)');
	} else {
		console.error(`❌ Target "${target}" tidak valid! Gunakan: dev | test | all`);
		process.exit(1);
	}

	console.info('\n✨ Seluruh proses seeding portal selesai dengan sukses!');
};

if (import.meta.main) {
	runSeedPortal().catch((err) => {
		console.error('❌ Terjadi kesalahan saat seeding portal:', err);
		process.exit(1);
	});
}
