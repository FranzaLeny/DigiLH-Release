import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { rakSkpd } from '@/modules/schema';

export type RakSkpdInsert = typeof rakSkpd.$inferInsert;

export type SyncRakSkpdItem = Omit<
	RakSkpdInsert,
	'id' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'
>;

export interface UpsertRakSkpdSipdParams {
	items: RakSkpdInsert[];
	client?: typeof db | DbTransaction;
}
