import type { KATEGORI_SURAT_KELUAR } from '@core/constants/surat';

import type { suratKeluar } from './surat-keluar.schema';

export type KategoriSuratKeluar = (typeof KATEGORI_SURAT_KELUAR)[number];

export type SuratKeluarRow = typeof suratKeluar.$inferSelect;
export type SuratKeluarColumnKey = keyof SuratKeluarRow;
export type SuratKeluarInsert = typeof suratKeluar.$inferInsert;
export type SuratKeluarInput = Omit<
	SuratKeluarInsert,
	'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt' | 'tahun' | 'status'
>;

export type SuratKeluarUpdateInput = Partial<
	Pick<
		SuratKeluarInsert,
		| 'skpdId'
		| 'penomoranId'
		| 'klasifikasiId'
		| 'kategori'
		| 'namaSkpd'
		| 'tanggal'
		| 'noTemplate'
		| 'noUrut'
		| 'tujuan'
		| 'tembusan'
		| 'perihal'
		| 'isiRingkas'
		| 'sifat'
		| 'keterangan'
		| 'status'
	>
>;

export interface SuratKeluarAgendaItem {
	nomorUrut: number;
	nomorBerkas: number;
	alamatPenerima: string[];
	tanggal: string;
	perihal: string;
	nomorPetunjuk: string | null;
	nomor: string;
	id: string;
	noUrut: number;
	penomoranId: string;
	namaPenomoran: string;
	namaJenisNaskah: string | null;
}

export interface SuratKeluarAgendaQuery {
	skpdId: string;
	tahun: number;
	penomoranId?: string | string[];
	kategori?: KategoriSuratKeluar;
}
