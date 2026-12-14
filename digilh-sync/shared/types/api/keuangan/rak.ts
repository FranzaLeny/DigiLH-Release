import type { PaginateResponse } from '../digilh-sync';

// Single Item RAK dari SIPD
export interface SyncRakItem {
	tahun: number;
	daerahId: string;
	kodeAkun: string;
	kodeBidangUrusan: string;
	kodeGiat: string;
	kodeProgram: string;
	kodeSkpd: string;
	kodeSubGiat: string;
	kodeSubSkpd: string;
	namaAkun: string;
	namaDana?: string;
	// namaBidangUrusan: string;
	// namaGiat: string;
	// namaProgram: string;
	// namaSkpd: string;
	// namaSubGiat: string;
	// namaSubSkpd: string;
	nilai?: number;
	nilaiRak?: number;
	rak?: number[];
	skpdId: string;
	subSkpdId: string;
	subGiatId: string;
	rkaSubGiatId: string;
	rkaSubGiatAktifId: string;
	jadwalId: string;
	akunId: string;
	danaId: string;
	sipdId: number;
	sipdAkunId: number;
	sipdDanaId?: number;
}

// Payload POST /sipd-sync/keuangan/rak (Upsert Batch)
export interface SyncRakUpsertPayload {
	tahun: number;
	daerahId: number;
	items: SyncRakItem[];
}

// Payload DELETE /sipd-sync/keuangan/rak (Delete Batch)
export interface SyncRakDeletePayload {
	skpdId?: string;
	jadwalId: string;
	ids: string[];
}

// Query Params GET /sipd-sync/keuangan/rak (Get Existing)
export interface GetRakQueryParams {
	jadwalId: string;
	limit: number;
	skpdId?: string | undefined;
	cursor?: string | undefined;
}

// Response dari GET /sipd-sync/keuangan/rak
export interface GetRakResponse extends PaginateResponse<RakSyncedItem> {}

type RakSyncedItem = { id: string; sipdId: number | null; rak: number[]; syncedAt: number | null };
