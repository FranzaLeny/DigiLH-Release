import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { rkaSkpd, rkaSkpdKepala } from '@/modules/schema';

export type RkaSkpdInsert = typeof rkaSkpd.$inferInsert;
export type RkaSkpdKepalaInsert = typeof rkaSkpdKepala.$inferInsert;

export interface SyncRkaSkpdItem {
	id: string;
	tahun: number;
	daerahId: string;
	skpdId: string;
	unitId: string;
	tapdId?: string | null;
	batasanPagu?: number;
	paguMurni?: number | null;
	pagu?: number | null;
	jadwalId: string;
	jadwalMurniId?: string | null;
}

export interface SyncRkaSkpdKepalaItem {
	id: string;
	rkaSkpdId: string;
	skpdId?: string | null;
	subSkpdId?: string | null;
	kepalaSkpdPegawaiId?: string | null;
	jabatanKepalaSkpd: string;
	namaKepalaSkpd: string;
	nipKepalaSkpd: string;
	pangkatKepalaSkpd?: string | null;
}

export interface UpsertRkaSkpdSipdParams {
	items: RkaSkpdInsert[];
	client?: typeof db | DbTransaction;
}

export interface UpsertRkaSkpdKepalaSipdParams {
	items: RkaSkpdKepalaInsert[];
	client?: typeof db | DbTransaction;
}
