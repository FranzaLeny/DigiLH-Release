import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { isDevelopmentEnv, isTestEnv } from '@core/utils/env';
import * as schema from '@modules/schema';

const isProductionDbName = (dbName: string): boolean =>
	/(^|[^a-z0-9])prod(uction)?([^a-z0-9]|$)/i.test(dbName);

export const resolveRuntimeDatabaseUrl = (): string => {
	if (isTestEnv()) {
		const testUrl = process.env.TEST_DATABASE_URL?.trim();
		if (!testUrl) {
			throw new Error('Variabel lingkungan TEST_DATABASE_URL belum disetel untuk mode test');
		}

		let parsed: URL;
		try {
			parsed = new URL(testUrl);
		} catch {
			throw new Error('Format TEST_DATABASE_URL tidak valid');
		}

		const dbName = parsed.pathname.replace(/^\//, '');
		if (!dbName || isProductionDbName(dbName)) {
			throw new Error(`TEST_DATABASE_URL tidak diizinkan mengarah ke database "${dbName}"`);
		}

		return testUrl;
	}

	const appUrl = process.env.DATABASE_URL?.trim();
	if (!appUrl) {
		throw new Error('Variabel lingkungan DATABASE_URL belum disetel');
	}

	return appUrl;
};

const connectionString = resolveRuntimeDatabaseUrl();
const isDev = isDevelopmentEnv();
const globalForDb = globalThis as unknown as { client: postgres.Sql | undefined };

const client =
	globalForDb.client ??
	postgres(connectionString, {
		// Berisi URL dengan @pooled.db.prisma.io:5432
		max: 1, // Cukup 1 per container Vercel karena pooling utama ditangani pooled.db.prisma.io
		idle_timeout: 10, // Lepas koneksi idle dengan cepat
		connect_timeout: 10, // Batas waktu koneksi awal
		prepare: false // WAJIB false agar tidak error "prepared statement already exists" pada pooler
	});

if (isDev) {
	globalForDb.client = client;
}
export const postgresDb = drizzle({ schema, client, logger: false });
