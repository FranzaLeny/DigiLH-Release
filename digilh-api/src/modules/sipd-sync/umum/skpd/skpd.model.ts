import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { skpd } from '@/modules/schema';

export type SkpdInsert = typeof skpd.$inferInsert;

export interface SyncSkpdItem {
	id: string;
	kode: string;
	nama: string;
	skpdId?: string | null;
	singkatan?: string | null;
	isSkpd?: number;
	status?: number;
	isDefault?: number;
	sipdDaerahId?: number | null;
	sipdKecamatanId?: number | null;
	sipdId?: number | null;
	sipdSkpdId?: number | null;
	sipdBidurIds?: number[];
}

export interface UpsertSkpdSipdParams {
	items: SkpdInsert[];
	client?: typeof db | DbTransaction;
}
