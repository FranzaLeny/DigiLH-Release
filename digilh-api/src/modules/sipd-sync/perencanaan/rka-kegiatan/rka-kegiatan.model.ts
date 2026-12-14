import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { rkaGiat, rkaGiatCapaian, rkaGiatHasil, rkaGiatOutput } from '@/modules/schema';

export type RkaGiatInsert = typeof rkaGiat.$inferInsert;
export type RkaGiatCapaianInsert = typeof rkaGiatCapaian.$inferInsert;
export type RkaGiatHasilInsert = typeof rkaGiatHasil.$inferInsert;
export type RkaGiatOutputInsert = typeof rkaGiatOutput.$inferInsert;

export interface SyncRkaGiatItem {
	id: string;
	sipdBlId?: number | null;
	giatId: string;
	kodeBl?: string | null;
	sasaran: string;
	jadwalId: string;
}

export interface SyncRkaGiatCapaianItem {
	id: string;
	rkaGiatId: string;
	tolakUkur?: string | null;
	target?: string | null;
	satuan?: string | null;
	targetTeks?: string | null;
	kodeRpjm?: string | null;
	sipdId?: number | null;
}

export interface SyncRkaGiatHasilItem {
	id: string;
	rkaGiatId: string;
	tolakUkur?: string | null;
	target?: number | null;
	satuan?: string | null;
	targetTeks?: string | null;
	tolakUkurSub?: string | null;
	targetSub?: string | null;
	satuanSub?: string | null;
	targetSubTeks?: string | null;
	sipdId?: number | null;
}

export interface SyncRkaGiatOutputItem {
	id: string;
	rkaGiatId: string;
	tolakUkur?: string | null;
	target?: string | null;
	satuan?: string | null;
	targetTeks?: string | null;
	kodeRpjm?: string | null;
	kodeRenstra?: string | null;
	sipdId?: number | null;
}

export interface UpsertRkaGiatSipdParams {
	items: RkaGiatInsert[];
	client?: typeof db | DbTransaction;
}

export interface UpsertRkaGiatCapaianSipdParams {
	items: RkaGiatCapaianInsert[];
	client?: typeof db | DbTransaction;
}

export interface UpsertRkaGiatHasilSipdParams {
	items: RkaGiatHasilInsert[];
	client?: typeof db | DbTransaction;
}

export interface UpsertRkaGiatOutputSipdParams {
	items: RkaGiatOutputInsert[];
	client?: typeof db | DbTransaction;
}
