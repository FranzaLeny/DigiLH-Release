import { defineConfig } from 'drizzle-kit';

const url = process.env.DRIZZLE_DATABASE_URL?.trim();

if (!url) {
	throw new Error(
		'DRIZZLE_DATABASE_URL belum disetel di variabel lingkungan (DATABASE_URL tidak digunakan oleh drizzle-kit)'
	);
}

export default defineConfig({
	schema: ['./src/modules/**/*.schema.ts', './src/modules/**/*.relations.ts'],
	tablesFilter: ['!pg_stat_statements*'],
	out: './drizzle',
	dialect: 'postgresql',
	dbCredentials: { url }
});
