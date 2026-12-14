import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { rkaJadwal } from '@/modules/schema';

export type InsertItem = typeof rkaJadwal.$inferInsert;

export interface FindManyParams {
	tahun: number;
	cursor?: string | null;
	limit: number;
	client?: typeof db | DbTransaction;
}

export type SyncItem = Omit<InsertItem, 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'>;

export interface UpsertSipdParams {
	items: InsertItem[];
	client?: typeof db | DbTransaction;
}
