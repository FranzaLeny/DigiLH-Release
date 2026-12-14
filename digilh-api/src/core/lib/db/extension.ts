import { sql } from 'drizzle-orm';

import db from '@core/lib/db';

const main = async () => {
	await db.execute(sql`CREATE EXTENSION IF NOT EXISTS pg_trgm;`);
	console.info('pg_trgm extension aktif.');
	await db.execute(sql`CREATE EXTENSION IF NOT EXISTS btree_gist;`);
	console.info('btree_gist extension aktif.');
};

main().catch(console.error);
