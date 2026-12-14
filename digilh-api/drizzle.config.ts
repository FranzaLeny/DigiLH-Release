import { defineConfig } from 'drizzle-kit';

const url = process.env.DATABASE_URL;

if (!url) {
	throw new Error('DATABASE_URL belum disetel di variabel lingkungan');
}

export default defineConfig({
	schema: ['./src/modules/**/*.schema.ts', './src/modules/**/*.relations.ts'],
	tablesFilter: ['!pg_stat_statements*'],
	out: './drizzle',
	dialect: 'postgresql',
	dbCredentials: { url }
});
