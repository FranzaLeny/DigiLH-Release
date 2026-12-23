import type { SuratKlasifikasiListItem } from '../klasifikasi-surat/types';
import type { KopSurat } from '../kop-surat/types';
import type { PenomoranListItem } from '../penomoran/types';
import type { SkpdListItem } from '../skpd/types';

export type SuratPengantarItem = {
	id: string;
	suratPengantarId: string;
	nomorUrut: number;
	uraian: string;
	banyaknya: string;
	keterangan: string | null;
};

export type SuratPengantarItemInput = {
	nomorUrut?: number;
	uraian: string;
	banyaknya: string;
	keterangan?: string | null;
};

export type SuratPengantarRow = {
	id: string;
	suratKeluarId: string | null;
	skpdId: string;
	namaSkpd: string;
	penomoranId: string;
	klasifikasiId: string;
	kopSuratId: string | null;
	tahun: number;
	tanggal: string;
	noTemplate: string | null;
	noUrut: number;
	sifat: string;
	tujuan: string[];
	tempatTujuan: string | null;
	tembusan: string[];
	perihal: string;
	isiRingkas: string;
	keterangan: string | null;
	pegawaiTtdId: string | null;
	namaTtd: string;
	jabatanTtd: string | null;
	pangkatTtd: string | null;
	nipTtd: string | null;
	tempatTtd: string;
	tanggalTerima: string | null;
	namaPenerima: string | null;
	jabatanPenerima: string | null;
	nipPenerima: string | null;
	kontakPenerima: string | null;
	catatanTerima: string | null;
	status: number;
	createdBy: string;
	updatedBy: string;
	createdAt: string;
	updatedAt: string;
};

export type SuratPengantarListItem = Pick<
	SuratPengantarRow,
	| 'id'
	| 'suratKeluarId'
	| 'skpdId'
	| 'namaSkpd'
	| 'penomoranId'
	| 'tahun'
	| 'tanggal'
	| 'noTemplate'
	| 'noUrut'
	| 'sifat'
	| 'tujuan'
	| 'tempatTujuan'
	| 'perihal'
	| 'namaTtd'
	| 'tanggalTerima'
	| 'namaPenerima'
	| 'status'
	| 'createdBy'
> & {
	jumlahItem: number;
	klasifikasiKode?: string | null;
	penomoranTemplate?: string | null;
	penomoranKode?: string | null;
	kodeSkpd?: string | null;
};

export type SuratPengantar = SuratPengantarRow & {
	items: SuratPengantarItem[];
	createdByUser: { name: string; username: string | null };
	updatedByUser: { name: string; username: string | null };
	skpd?: SkpdListItem | null;
	klasifikasi?: SuratKlasifikasiListItem | null;
	kopSurat?: KopSurat | null;
	pegawaiTtd?: {
		id: string;
		nama: string;
		nip: string | null;
		jabatan: string | null;
		kodePangkatGolongan: string | null;
	} | null;
	penomoran?: (PenomoranListItem & { kategori?: string }) | null;
};

export type SuratPengantarCreateInput = {
	skpdId: string;
	namaSkpd: string;
	penomoranId: string;
	klasifikasiId: string;
	kopSuratId: string | null;
	tanggal: string;
	noTemplate: string | null;
	sifat: string;
	tujuan: string[];
	tempatTujuan: string | null;
	tembusan: string[];
	perihal: string | null;
	isiRingkas: string | null;
	keterangan: string | null;
	pegawaiTtdId: string | null;
	namaTtd: string | null;
	jabatanTtd: string | null;
	pangkatTtd: string | null;
	nipTtd: string | null;
	tempatTtd: string;
	items: SuratPengantarItemInput[];
};

export type SuratPengantarUpdateInput = Partial<SuratPengantarCreateInput>;

export type SuratPengantarTerimaInput = {
	tanggalTerima: string;
	namaPenerima: string;
	jabatanPenerima: string | null;
	nipPenerima: string | null;
	kontakPenerima: string | null;
	catatanTerima: string | null;
};

export type GetSuratPengantarParams = {
	search?: string;
	limit?: number;
	sort?: string | string[];
	status?: number | number[];
	tahun?: number;
	skpdId?: string;
	penomoranId?: string | string[];
	sifat?: string;
	tanggalMulai?: string;
	tanggalAkhir?: string;
};
