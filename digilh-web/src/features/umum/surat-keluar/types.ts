import type { KATEGORI_SURAT_KELUAR } from '@/shared/constants/surat';
import type { SuratKlasifikasiListItem } from '../klasifikasi-surat/types';
import type { PenomoranListItem } from '../penomoran/types';
import type { SkpdListItem } from '../skpd/types';

export type KategoriSuratKeluar = (typeof KATEGORI_SURAT_KELUAR)[number];

export type SuratKeluarRow = {
	id: string;
	skpdId: string;
	klasifikasiId: string;
	penomoranId: string;
	kategori: KategoriSuratKeluar;
	namaSkpd: string;
	tanggal: string;
	noTemplate: string | null;
	noUrut: number;
	tujuan: string[];
	tembusan: string[];
	perihal: string;
	isiRingkas: string;
	sifat: string;
	keterangan: string | null;
	status: number;
	createdAt: string;
	updatedAt: string;
	createdBy: string;
	updatedBy: string;
};

export type SuratKeluarCreateInput = CreateInput<
	SuratKeluarRow,
	| 'skpdId'
	| 'penomoranId'
	| 'klasifikasiId'
	| 'kategori'
	| 'namaSkpd'
	| 'tanggal'
	| 'tujuan'
	| 'tembusan'
	| 'perihal'
	| 'isiRingkas'
	| 'sifat'
>;

export type SuratKeluarUpdateInput = Partial<SuratKeluarCreateInput>;

export type SuratKeluarListItem = Pick<
	SuratKeluarRow,
	| 'id'
	| 'namaSkpd'
	| 'tanggal'
	| 'noUrut'
	| 'perihal'
	| 'isiRingkas'
	| 'kategori'
	| 'sifat'
	| 'status'
	| 'createdBy'
	| 'tujuan'
	| 'penomoranId'
	| 'noTemplate'
> & {
	klasifikasiKode?: string | null;
	penomoranTemplate?: string | null;
	penomoranKode?: string | null;
	kodeSkpd?: string | null;
	suratPengantarId?: string | null;
	notaDinasPdId?: string | null;
};

export type SuratKeluar = SuratKeluarRow & {
	createdByUser: { name: string; username: string | null };
	updatedByUser: { name: string; username: string | null };
	penomoran?: PenomoranListItem | null;
	klasifikasi?: SuratKlasifikasiListItem | null;
	skpd?: SkpdListItem | null;
	suratPengantar?: {
		id: string;
		tempatTujuan: string | null;
		namaTtd: string;
		tanggalTerima: string | null;
		namaPenerima: string | null;
	} | null;
	notaDinasPd?: { id: string; namaKegiatan: string | null; namaTtd: string; tanggal: string } | null;
};

export type GetSuratKeluarParams = {
	search?: string;
	limit?: number;
	sort?: string | string[];
	status?: number | number[];
	tahun?: number;
	skpdId?: string;
	penomoranId?: string | string[];
	kategori?: KategoriSuratKeluar | KategoriSuratKeluar[];
};

export type GetOneSuratKeluarParams = { status?: number };
