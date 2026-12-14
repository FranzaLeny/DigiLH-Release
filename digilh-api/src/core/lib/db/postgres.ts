import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import * as schema from '@modules/schema';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
	throw new Error('Variabel lingkungan DATABASE_URL belum disetel');
}
const isDev = process.env.NODE_ENV === 'development';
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
