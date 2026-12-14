import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const syncLogTable = sqliteTable('sync_log', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	module: text('module').notNull(),
	source: text('source').notNull(),
	direction: text('direction').notNull(),
	status: text('status').notNull(),
	totalItems: integer('total_items').default(0),
	syncedItems: integer('synced_items').default(0),
	errorMessage: text('error_message'),
	startedAt: integer('started_at'),
	finishedAt: integer('finished_at'),
	createdAt: integer('created_at').default(sql`(unixepoch())`)
});
