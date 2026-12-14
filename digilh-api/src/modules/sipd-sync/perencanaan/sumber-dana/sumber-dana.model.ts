import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { sumberDana } from '@/modules/schema';

export type SumberDanaInsert = typeof sumberDana.$inferInsert;

export interface SyncSumberDanaItem {
	id: string;
	kodeDana: string;
	namaDana: string;
	level?: number;
	status?: number;
	setInput?: number;
	setKabKota?: number;
	setProv?: number;
	sipdId?: number | null;
	sipdDaerahId?: number | null;
	sipdJnsDanaId?: number | null;
	sipdTypeDanaId?: number | null;
}

export interface SyncMapSumberDanaTahunItem {
	tahun: number;
	sumberDanaId: string;
}

export interface UpsertSumberDanaSipdParams {
	items: SumberDanaInsert[];
	client?: typeof db | DbTransaction;
}

export interface UpsertMapSumberDanaTahunParams {
	items: { tahun: number; sumberDanaId: string }[];
	client?: typeof db | DbTransaction;
}
