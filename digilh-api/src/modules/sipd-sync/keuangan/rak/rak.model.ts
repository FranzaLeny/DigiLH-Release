import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { rak } from '@/modules/schema';

export type RakInsert = typeof rak.$inferInsert;

export interface FindManyRakBySipdParams {
	jadwalId: string;
	skpdId?: string | null;
	cursor?: string | null;
	limit: number;
	client?: typeof db | DbTransaction;
}

export interface FindRakBySipdIdParams {
	sipdId: number;
	client?: typeof db | DbTransaction;
}

export type SyncRakItem = Omit<
	RakInsert,
	'id' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'
>;

export interface UpsertRakSipdParams {
	items: RakInsert[];
	client?: typeof db | DbTransaction;
}
