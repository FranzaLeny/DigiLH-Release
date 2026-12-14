import type { suratMasuk } from './surat-masuk.schema';

export type SuratMasukRow = typeof suratMasuk.$inferSelect;
export type SuratMasukColumnKey = keyof SuratMasukRow;
export type SuratMasukInsert = typeof suratMasuk.$inferInsert;
export type SuratMasukInput = Omit<
	SuratMasukInsert,
	| 'createdBy'
	| 'updatedBy'
	| 'createdAt'
	| 'updatedAt'
	| 'tahun'
	| 'status'
	| 'noUrut'
	| 'namaPenerima'
	| 'nipPenerima'
	| 'pangkatPenerima'
> & { namaPenerima?: string | null };

export type SuratMasukUpdateInput = Partial<SuratMasukInput>;

export interface SuratMasukAgendaItem {
	id: string;
	noUrut: number;
	noBerkas: string | null;
	pengirim: string;
	tanggalSurat: string;
	noSurat: string;
	perihal: string;
	noPetunjuk: string | null;
	noPaket: string | null;
	sifat: string;
	tanggalTerima: string;
	namaPenerima: string;
	nipPenerima: string | null;
	pangkatPenerima: string | null;
	penomoranId: string;
	namaPenomoran: string;
}

export interface SuratMasukAgendaQuery {
	skpdId: string;
	tahun: number;
	penomoranId?: string | string[];
	tanggalMulai?: string;
	tanggalAkhir?: string;
}
