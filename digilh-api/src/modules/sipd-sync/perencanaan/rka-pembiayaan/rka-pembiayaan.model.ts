import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { rkaPembiayaan } from '@/modules/schema';

export type RkaPembiayaanInsert = typeof rkaPembiayaan.$inferInsert;

export interface SyncRkaPembiayaanItem {
	id: string;
	tahun: number;
	daerahId: string;
	akunId: string;
	uraian: string;
	keterangan?: string | null;
	volume?: number;
	satuan: string;
	koefisien?: string | null;
	nilai?: number;
	total?: number;
	murni?: number;
	unitId: string;
	skpdId: string;
	rkaSkpdId: string;
	jadwalId: string;
	jadwalMurniId?: string | null;
	sipdId?: number | null;
	sipdIdUnik?: string | null;
	sipdDaerahId?: number | null;
	sipdUnitId?: number | null;
	sipdAkunId?: number | null;
	sipdJadwalId?: number | null;
}

export interface UpsertRkaPembiayaanSipdParams {
	items: RkaPembiayaanInsert[];
	client?: typeof db | DbTransaction;
}
