import type { PaginateResponse } from './digilh-sync';

// Query Params GET /sipd-sync/jadwal (Get Existing)
export interface GetJadwalQueryParams {
	tahun: number;
	limit: number;
	cursor?: string | undefined;
}

// Response dari GET /sipd-sync/jadwal
export interface GetJadwalResponse extends PaginateResponse<JadwalSyncedItem> {}

type JadwalSyncedItem = {
	id: string;
	sipdId: number | null;
	sipdJadwalPenatausahaanId: number | null;
	jadwalPenatausahaanId: string | null;
	syncedAt: number | null;
};

// Payload PATCH /sipd-sync/jadwal (Upsert Batch)
export type SyncJadwalPatchPayload = SyncJadwalItem[];
export interface SyncJadwalItem {
	// status?: number | undefined;
	tahun: number;
	id: string;
	sipdId: number;
	namaTahap: string | null;
	isPerubahan: number;
	isSipd: number;
	jadwalPenatausahaanId?: string;
	geserKhusus: number;
	namaSubTahap: string;
	tahapId: string;
	waktuMulai: Date;
	waktuSelesai: Date;
	sipdJadwalPenatausahaanId?: number;
	sipdJadwalPenatausahaan?: string;
}

export type SyncJadwalResponse = { id: string }[];

// Payload DELETE /sipd-sync/jadwal (Delete Batch)
export interface SyncJadwalDeletePayload {
	skpdId?: string;
	jadwalId: string;
	ids: string[];
}
