import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { daerah } from '@/modules/schema';

export type DaerahInsert = typeof daerah.$inferInsert;

export interface SyncDaerahItem {
	id: string;
	namaDaerah: string;
	level: number;
	propId?: string | null;
	kabKotaId?: string | null;
	camatId?: string | null;
	lurahId?: string | null;
	sipdIdProp?: number | null;
	sipdIdKabKota?: number | null;
	sipdIdCamat?: number | null;
	sipdIdLurah?: number | null;
	isDesa?: number;
	status?: number;
}

export interface UpsertDaerahSipdParams {
	items: DaerahInsert[];
	client?: typeof db | DbTransaction;
}
