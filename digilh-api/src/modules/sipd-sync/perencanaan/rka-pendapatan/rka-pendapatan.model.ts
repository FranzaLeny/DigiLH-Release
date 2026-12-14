import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { rkaPendapatan } from '@/modules/schema';

export type RkaPendapatanInsert = typeof rkaPendapatan.$inferInsert;

export interface SyncRkaPendapatanItem {
	id: string;
	tahun: number;
	daerahId: string;
	unitId: string;
	skpdId: string;
	rkaSkpdId: string;
	akunId: string;
	uraian: string;
	keterangan?: string | null;
	volume?: number;
	satuan: string;
	koefisien: string;
	nilai?: number;
	total?: number;
	volumeMurni?: number | null;
	satuanMurni?: string | null;
	koefisienMurni?: string | null;
	nilaiMurni?: number | null;
	totalMurni?: number | null;
	jadwalId: string;
	jadwalMurniId?: string | null;
}

export interface UpsertRkaPendapatanSipdParams {
	items: RkaPendapatanInsert[];
	client?: typeof db | DbTransaction;
}
