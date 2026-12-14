import { type SQL, sql } from 'drizzle-orm';
import {
	bigint,
	boolean,
	foreignKey,
	index,
	integer,
	pgTable,
	text,
	timestamp,
	uuid
} from 'drizzle-orm/pg-core';

import { UUID_GENERATOR } from '@core/constants/uuid';

const now = () => new Date();

export const user = pgTable('dt_auth_user', {
	id: uuid('id').default(UUID_GENERATOR).primaryKey(),
	name: text('name').notNull(),
	email: text('email').notNull().unique(),
	emailVerified: boolean('email_verified').default(false).notNull(),
	image: text('image'),
	createdAt: timestamp('created_at').defaultNow().notNull(),
	updatedAt: timestamp('updated_at').defaultNow().$onUpdate(now).notNull(),
	role: text('role').default('user'),
	banned: boolean('banned').default(false),
	banReason: text('ban_reason'),
	banExpires: timestamp('ban_expires'),
	username: text('username').unique(),
	displayUsername: text('display_username'),
	mustChangePassword: boolean('must_change_password').default(false).notNull(),
	searchName: text('search_name').generatedAlwaysAs(
		(): SQL => sql`translate(lower(${user.name}), E' \t\n\r', '')`
	)
});

export const session = pgTable(
	'dt_auth_session',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		expiresAt: timestamp('expires_at').notNull(),
		token: text('token').notNull().unique(),
		createdAt: timestamp('created_at').notNull(),
		updatedAt: timestamp('updated_at').$onUpdate(now).notNull(),
		ipAddress: text('ip_address'),
		userAgent: text('user_agent'),
		userId: uuid('user_id').notNull(),
		impersonatedBy: text('impersonated_by')
	},
	(table) => [
		index('idx_auth_session_user_id').on(table.userId),
		foreignKey({
			name: 'fk_auth_session_user_id',
			columns: [table.userId],
			foreignColumns: [user.id]
		})
			.onDelete('cascade')
			.onUpdate('no action')
	]
);

export const account = pgTable(
	'dt_auth_account',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		accountId: text('account_id').notNull(),
		providerId: text('provider_id').notNull(),
		userId: uuid('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		accessToken: text('access_token'),
		refreshToken: text('refresh_token'),
		idToken: text('id_token'),
		accessTokenExpiresAt: timestamp('access_token_expires_at'),
		refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
		scope: text('scope'),
		password: text('password'),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at')
			.$onUpdate(() => /* @__PURE__ */ new Date())
			.notNull()
	},
	(table) => [index('account_userId_idx').on(table.userId)]
);

export const verification = pgTable(
	'dt_auth_verification',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		identifier: text('identifier').notNull(),
		value: text('value').notNull(),
		expiresAt: timestamp('expires_at').notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().$onUpdate(now).notNull()
	},
	(table) => [index('idx_auth_verification_identifier').on(table.identifier)]
);

export const rateLimit = pgTable('dt_auth_rate_limit', {
	id: uuid('id').default(UUID_GENERATOR).primaryKey(),
	key: text('key').notNull().unique(),
	count: integer('count').notNull(),
	lastRequest: bigint('last_request', { mode: 'number' }).notNull()
});

export const apikey = pgTable(
	'dt_auth_api_key',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		configId: text('config_id').default('default').notNull(),
		name: text('name'),
		start: text('start'),
		referenceId: text('reference_id').notNull(),
		prefix: text('prefix'),
		key: text('key').notNull(),
		refillInterval: integer('refill_interval'),
		refillAmount: integer('refill_amount'),
		lastRefillAt: timestamp('last_refill_at'),
		enabled: boolean('enabled').default(true),
		rateLimitEnabled: boolean('rate_limit_enabled').default(true),
		rateLimitTimeWindow: integer('rate_limit_time_window').default(3600000),
		rateLimitMax: integer('rate_limit_max').default(1000),
		requestCount: integer('request_count').default(0),
		remaining: integer('remaining'),
		lastRequest: timestamp('last_request'),
		expiresAt: timestamp('expires_at'),
		createdAt: timestamp('created_at').notNull(),
		updatedAt: timestamp('updated_at').notNull(),
		permissions: text('permissions'),
		metadata: text('metadata')
	},
	(table) => [
		index('apikey_configId_idx').on(table.configId),
		index('apikey_referenceId_idx').on(table.referenceId),
		index('apikey_key_idx').on(table.key)
	]
);
