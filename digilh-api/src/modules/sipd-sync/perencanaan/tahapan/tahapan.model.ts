import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { tahapan } from '@/modules/schema';

export type TahapanInsert = typeof tahapan.$inferInsert;

export interface SyncTahapanItem {
	id: string;
	namaTahap: string;
	statusTahap?: string | null;
	tipeTahap?: string | null;
	status?: number;
}

export interface UpsertTahapanSipdParams {
	items: TahapanInsert[];
	client?: typeof db | DbTransaction;
}
