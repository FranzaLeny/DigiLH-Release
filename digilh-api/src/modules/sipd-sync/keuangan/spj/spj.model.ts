import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { spj } from '@/modules/schema';

export type SpjInsert = typeof spj.$inferInsert;

export type SyncSpjItem = Omit<
	SpjInsert,
	'id' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'
>;

export interface UpsertSpjSipdParams {
	items: SpjInsert[];
	client?: typeof db | DbTransaction;
}
