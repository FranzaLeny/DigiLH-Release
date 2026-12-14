import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type { akun } from '@/modules/schema';

export type AkunInsert = typeof akun.$inferInsert;

export interface SyncAkunItem {
	id: string;
	parentId?: string | null;
	sipdId?: number | null;
	kodeAkun: string;
	namaAkun: string;
	sipdDaerahId?: number | null;
	sipdJnsDanaId?: number | null;
	level: number;
	deskripsi?: string | null;

	isBagiHasil?: number;
	isBankeuKhusus?: number;
	isBankeuUmum?: number;
	isBarjas?: number;
	isBl?: number;
	isBos?: number;
	isBtt?: number;
	isBunga?: number;
	isGajiAsn?: number;
	isHibahBrg?: number;
	isHibahUang?: number;
	isLocked?: number;
	isModalTanah?: number;
	isPembiayaan?: number;
	isPendapatan?: number;
	isSosialBrg?: number;
	isSosialUang?: number;
	isSubsidi?: number;
	isTkdn?: number;

	setInput?: number;
	setKabKota?: number;
	setLokus?: string | null;
	setProv?: number;
	setPerjadin?: number;
}

export interface SyncMapAkunTahunItem {
	tahun: number;
	akunId: string;
}

export interface UpsertAkunSipdParams {
	items: AkunInsert[];
	client?: typeof db | DbTransaction;
}

export interface UpsertMapAkunTahunParams {
	items: { tahun: number; akunId: string }[];
	client?: typeof db | DbTransaction;
}
