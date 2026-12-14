import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { standarHarga } from '@/modules/schema';

export type StandarHargaInsert = typeof standarHarga.$inferInsert;

export interface SyncStandarHargaItem {
	id: string;
	harga?: number;
	kelompok: number;
	kodeKelStandarHarga: string;
	kodeStandarHarga: string;
	namaKelStandarHarga: string;
	namaStandarHarga: string;
	nilaiTkdn?: number;
	satuan: string;
	tahun: number;
	tipeStandarHarga: string;
	status?: number;
	isPdn?: number;
	isSipd?: number;
	spek?: string | null;
	sipdId?: number | null;
	sipdDaerahId?: number | null;
	sipdKelStandarHargaId?: number | null;
}

export interface SyncMapStandarHargaAkunItem {
	standarHargaId: string;
	akunId: string;
}

export interface UpsertStandarHargaSipdParams {
	items: StandarHargaInsert[];
	client?: typeof db | DbTransaction;
}

export interface UpsertMapStandarHargaAkunParams {
	items: { standarHargaId: string; akunId: string }[];
	client?: typeof db | DbTransaction;
}
