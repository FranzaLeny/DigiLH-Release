import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { rkaSubGiatRinciKel } from '@/modules/schema';

export type RkaSubGiatRinciKelInsert = typeof rkaSubGiatRinciKel.$inferInsert;

export interface SyncRkaSubGiatRinciKelItem {
	id: string;
	nama: string;
	isPaket?: number;
	namaJenisBarjas?: string | null;
	namaMetodeBarjas?: string | null;
	rkaSubGiatAktifId: string;
	sipdId?: number | null;
	sipdUnikId?: string | null;
	sipdDanaId?: number | null;
	sipdJenisBarjasId?: number | null;
	sipdMetodeBarjasId?: number | null;
}

export interface UpsertRkaSubGiatRinciKelSipdParams {
	items: RkaSubGiatRinciKelInsert[];
	client?: typeof db | DbTransaction;
}
