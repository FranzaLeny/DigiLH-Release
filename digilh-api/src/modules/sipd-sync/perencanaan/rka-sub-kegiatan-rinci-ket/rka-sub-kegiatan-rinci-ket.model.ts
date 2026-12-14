import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { rkaSubGiatRinciKet } from '@/modules/schema';

export type RkaSubGiatRinciKetInsert = typeof rkaSubGiatRinciKet.$inferInsert;

export interface SyncRkaSubGiatRinciKetItem {
	id: string;
	nama: string;
	rkaSubGiatAktifId: string;
	sipdKetSubBlId?: number | null;
}

export interface UpsertRkaSubGiatRinciKetSipdParams {
	items: RkaSubGiatRinciKetInsert[];
	client?: typeof db | DbTransaction;
}
