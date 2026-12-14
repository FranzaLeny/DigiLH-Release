import type { PegawaiListItem } from '../pegawai/types';
import type { PenomoranListItem } from '../penomoran/types';
import type { SkpdListItem } from '../skpd/types';
import type { SIFAT_SURAT_OBJ } from './constants';

export type SuratMasukRow = {
	id: string;
	skpdId: string;
	namaSkpd: string;
	penomoranId: string;
	tahun: number;
	noUrut: number;
	noBerkas: string | null;
	pengirim: string;
	tanggalSurat: string;
	noSurat: string;
	perihal: string;
	noPetunjuk: string | null;
	noPaket: string | null;
	sifat: keyof typeof SIFAT_SURAT_OBJ;
	tanggalTerima: string;
	pegawaiId: string | null;
	namaPenerima: string;
	nipPenerima: string | null;
	pangkatPenerima: string | null;
	status: number;
	createdAt: string;
	updatedAt: string;
	createdBy: string;
	updatedBy: string;
};

export type SuratMasukCreateInput = CreateInput<
	SuratMasukRow,
	| 'skpdId'
	| 'namaSkpd'
	| 'penomoranId'
	| 'pengirim'
	| 'tanggalSurat'
	| 'noSurat'
	| 'perihal'
	| 'sifat'
	| 'tanggalTerima'
> & {
	noBerkas?: string | null;
	noPetunjuk?: string | null;
	noPaket?: string | null;
	pegawaiId?: string | null;
	namaPenerima?: string | null;
};

export type SuratMasukUpdateInput = Partial<SuratMasukCreateInput>;

export type SuratMasukListItem = Pick<
	SuratMasukRow,
	| 'id'
	| 'skpdId'
	| 'namaSkpd'
	| 'penomoranId'
	| 'tahun'
	| 'noUrut'
	| 'noBerkas'
	| 'pengirim'
	| 'tanggalSurat'
	| 'noSurat'
	| 'perihal'
	| 'sifat'
	| 'tanggalTerima'
	| 'pegawaiId'
	| 'namaPenerima'
	| 'nipPenerima'
	| 'pangkatPenerima'
	| 'status'
	| 'createdBy'
>;

export type SuratMasuk = SuratMasukRow & {
	createdByUser: { name: string; username: string | null };
	updatedByUser: { name: string; username: string | null };
	penomoran?: PenomoranListItem | null;
	skpd?: SkpdListItem | null;
	pegawai?: Pick<PegawaiListItem, 'id' | 'nama' | 'nip' | 'jabatan' | 'kodePangkatGolongan'> | null;
};

export type GetSuratMasukParams = {
	page?: number;
	limit?: number;
	search?: string;
	sort?: string | string[];
	status?: number | number[];
	tahun?: number;
	skpdId?: string | string[];
	penomoranId?: string | string[];
	pegawaiId?: string;
	sifat?: string;
	tanggalMulai?: string;
	tanggalAkhir?: string;
};
