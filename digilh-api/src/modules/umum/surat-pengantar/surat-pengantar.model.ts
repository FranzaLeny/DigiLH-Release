import type { suratPengantar, suratPengantarItem } from './surat-pengantar.schema';

export type SuratPengantarRow = typeof suratPengantar.$inferSelect;
export type SuratPengantarInsert = typeof suratPengantar.$inferInsert;
export type SuratPengantarColumnKey = keyof typeof suratPengantar.$inferSelect;

export type SuratPengantarItemRow = typeof suratPengantarItem.$inferSelect;
export type SuratPengantarItemInsert = typeof suratPengantarItem.$inferInsert;

export interface SuratPengantarItemInput {
	nomorUrut?: number;
	uraian: string;
	banyaknya: string;
	keterangan?: string | null;
}

export interface SuratPengantarInput {
	skpdId: string;
	namaSkpd: string;
	penomoranId: string;
	klasifikasiId: string;
	kopSuratId?: string | null;
	tanggal: string;
	noTemplate?: string | null;
	sifat: string;
	tujuan: string[];
	tempatTujuan?: string | null;
	tembusan?: string[];
	perihal?: string | null;
	isiRingkas?: string | null;
	keterangan?: string | null;
	pegawaiTtdId?: string | null;
	namaTtd?: string | null;
	jabatanTtd?: string | null;
	pangkatTtd?: string | null;
	nipTtd?: string | null;
	tempatTtd: string;
	items: SuratPengantarItemInput[];
}

export type SuratPengantarUpdateInput = Partial<SuratPengantarInput>;

export interface SuratPengantarTerimaInput {
	tanggalTerima: string;
	namaPenerima: string;
	jabatanPenerima?: string | null;
	nipPenerima?: string | null;
	kontakPenerima?: string | null;
	catatanTerima?: string | null;
}

export interface SuratPengantarAgendaItem {
	id: string;
	suratKeluarId: string;
	nomorUrut: number;
	noUrut: number;
	nomorBerkas: number;
	nomor: string;
	tanggal: string;
	tujuan: string[];
	tempatTujuan: string | null;
	perihal: string;
	nomorPetunjuk: string | null;
	sifat: string;
	namaTtd: string;
	tanggalTerima: string | null;
	namaPenerima: string | null;
	jumlahItem: number;
	penomoranId: string;
	namaPenomoran: string;
	namaJenisNaskah: string | null;
}

export interface SuratPengantarAgendaQuery {
	skpdId: string;
	tahun: number;
	penomoranId?: string | string[];
	tanggalMulai?: string;
	tanggalAkhir?: string;
}
