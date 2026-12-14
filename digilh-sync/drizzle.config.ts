import { defineConfig } from 'drizzle-kit';
import manifest from './settings.json';
export default defineConfig({
	schema: ['electron/db/schema/index.ts'],
	out: './drizzle',
	dialect: 'sqlite',
	dbCredentials: {
		url:manifest.db_file
	},
});
