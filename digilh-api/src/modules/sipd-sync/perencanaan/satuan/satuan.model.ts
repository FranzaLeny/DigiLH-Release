import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { satuan } from '@/modules/schema';

export type SatuanInsert = typeof satuan.$inferInsert;

export interface SyncSatuanItem {
	id: string;
	namaSatuan: string;
	sipdId?: number | null;
	status?: number;
}

export interface UpsertSatuanSipdParams {
	items: SatuanInsert[];
	client?: typeof db | DbTransaction;
}
