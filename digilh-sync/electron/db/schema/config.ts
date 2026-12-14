import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';

export const configTable = sqliteTable(
	'config',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		key: text('key').notNull(),
		value: text('value').notNull(),
		updatedAt: integer('updated_at').default(sql`(unixepoch())`)
	},
	(table) => [unique().on(table.key)]
);
