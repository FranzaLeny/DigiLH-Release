import { sql } from 'drizzle-orm';
import {
	boolean,
	foreignKey,
	index,
	jsonb,
	pgTable,
	smallint,
	timestamp,
	uuid,
	varchar
} from 'drizzle-orm/pg-core';

import { UUID_GENERATOR } from '@core/constants/uuid';
import { user } from '@modules/sistem/auth/auth.schema';

import type { LogoStyle, TextStyle } from './kop-surat.model';

export const kopSurat = pgTable(
	'dt_umum_kop_surat',
	{
		id: uuid('id').default(UUID_GENERATOR).primaryKey(),
		skpdId: uuid('skpd_id'),
		status: smallint('status').notNull().default(0),
		isDefault: smallint('is_default').notNull().default(0),
		jenis: smallint('jenis').notNull().default(1),
		nama: varchar('nama', { length: 255 }).notNull(),
		topBaris1: varchar('top_baris_1', { length: 255 }),
		topBaris1Style: jsonb('top_baris_1_style').$type<TextStyle>(),
		topBaris2: varchar('top_baris_2', { length: 255 }),
		topBaris2Style: jsonb('top_baris_2_style').$type<TextStyle>(),
		topBaris3: varchar('top_baris_3', { length: 255 }),
		topBaris3Style: jsonb('top_baris_3_style').$type<TextStyle>(),
		topBaris4: varchar('top_baris_4', { length: 255 }),
		topBaris4Style: jsonb('top_baris_4_style').$type<TextStyle>(),
		topBaris5: varchar('top_baris_5', { length: 255 }),
		topBaris5Style: jsonb('top_baris_5_style').$type<TextStyle>(),
		topBaris6: varchar('top_baris_6', { length: 255 }),
		topBaris6Style: jsonb('top_baris_6_style').$type<TextStyle>(),
		topPemisah: boolean('top_pemisah').default(true),
		topLogo1: varchar('top_logo_1', { length: 511 }),
		topLogo1Style: jsonb('top_logo_1_style').$type<LogoStyle>(),
		topLogo2: varchar('top_logo_2', { length: 511 }),
		topLogo2Style: jsonb('top_logo_2_style').$type<LogoStyle>(),
		bottomBaris1: varchar('bottom_baris_1', { length: 255 }),
		bottomBaris1Style: jsonb('bottom_baris_1_style').$type<TextStyle>(),
		bottomBaris2: varchar('bottom_baris_2', { length: 255 }),
		bottomBaris2Style: jsonb('bottom_baris_2_style').$type<TextStyle>(),
		bottomBaris3: varchar('bottom_baris_3', { length: 255 }),
		bottomBaris3Style: jsonb('bottom_baris_3_style').$type<TextStyle>(),
		bottomBaris4: varchar('bottom_baris_4', { length: 255 }),
		bottomBaris4Style: jsonb('bottom_baris_4_style').$type<TextStyle>(),
		bottomPemisah: boolean('bottom_pemisah').default(true),
		bottomLogo1: varchar('bottom_logo_1', { length: 511 }),
		bottomLogo1Style: jsonb('bottom_logo_1_style').$type<LogoStyle>(),
		bottomLogo2: varchar('bottom_logo_2', { length: 511 }),
		bottomLogo2Style: jsonb('bottom_logo_2_style').$type<LogoStyle>(),

		createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.$onUpdate(() => new Date()),
		createdBy: uuid('created_by').notNull(),
		updatedBy: uuid('updated_by').notNull()
	},

	(table) => [
		index('idx_umum_kop_surat_search').using('gin', table.nama.op('gin_trgm_ops')),
		index('idx_umum_kop_surat_skpd_status').on(table.skpdId, table.status),
		index('idx_umum_kop_surat_status_default_created').on(
			table.status,
			table.isDefault,
			table.createdAt
		),
		index('idx_umum_kop_surat_is_default_skpd')
			.on(table.isDefault, table.skpdId)
			.where(sql`${table.isDefault} = 1`),
		foreignKey({
			name: 'fk_umum_kop_surat_created_by',
			columns: [table.createdBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action'),
		foreignKey({
			name: 'fk_umum_kop_surat_updated_by',
			columns: [table.updatedBy],
			foreignColumns: [user.id]
		})
			.onDelete('no action')
			.onUpdate('no action')
	]
);
