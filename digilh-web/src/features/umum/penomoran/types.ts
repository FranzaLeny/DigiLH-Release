import type { SkpdListItem } from '../skpd/types';
import type { KATEGORI_PENOMORAN_VALUES } from './constants';

export type PenomoranKategori = (typeof KATEGORI_PENOMORAN_VALUES)[number];

export type JenisNaskahRow = {
	id: string;
	nama: string;
	kode: string | null;
	isTerpusat: boolean;
	deskripsi: string | null;
	status: number;
	createdAt: string;
	updatedAt: string;
};

export type JenisNaskahCreateInput = Pick<JenisNaskahRow, 'nama'> & {
	kode?: string | null;
	isTerpusat?: boolean;
	deskripsi?: string | null;
	status?: number;
};

export type JenisNaskahUpdateInput = Partial<JenisNaskahCreateInput>;

export type JenisNaskahListItem = JenisNaskahRow;

export type JenisNaskah = JenisNaskahRow;

export type PenomoranRow = {
	id: string;
	skpdId: string;
	status: number;
	nama: string;
	kategori: PenomoranKategori;
	createdAt: string;
	updatedAt: string;
	createdBy: string;
	updatedBy: string;
	kodeSkpd: string | null;
	tahun: number;
	jenisNaskahId: string;
	template: string | null;
	kode: string | null;
	nomorUrut: number;
	tanggalTerakhir: string | null;
	deskripsi: string | null;
	keterangan: string | null;
};

export type PenomoranCreateInput = Pick<
	PenomoranRow,
	| 'jenisNaskahId'
	| 'template'
	| 'tahun'
	| 'skpdId'
	| 'nama'
	| 'nomorUrut'
	| 'deskripsi'
	| 'keterangan'
	| 'kode'
	| 'kodeSkpd'
> & { kategori?: PenomoranKategori; status?: number };

export type PenomoranUpdateInput = Partial<PenomoranCreateInput> & {
	tanggalTerakhir?: string | null;
};

export type PenomoranCopyInput = { tahunSumber: number; tahunTujuan: number; skpdId?: string };

export type PenomoranListItem = Pick<
	PenomoranRow,
	| 'id'
	| 'status'
	| 'nama'
	| 'kategori'
	| 'updatedBy'
	| 'deskripsi'
	| 'jenisNaskahId'
	| 'template'
	| 'nomorUrut'
	| 'keterangan'
	| 'skpdId'
	| 'kode'
	| 'kodeSkpd'
> & { jenisNaskah?: Pick<JenisNaskahRow, 'id' | 'nama' | 'kode' | 'isTerpusat' | 'status'> | null };

export type Penomoran = PenomoranRow & {
	jenisNaskah: Pick<JenisNaskahRow, 'id' | 'nama' | 'kode' | 'isTerpusat' | 'status'>;
	createdByUser: { name: string; username: string | null };
	updatedByUser: { name: string; username: string | null };
	skpd: SkpdListItem;
};

export type GetOnePenomoranParams = { status?: number | number[]; tahun?: number | number[] };

export type GetPenomoranParams = GetOnePenomoranParams & {
	search?: string;
	limit?: number;
	sort?: string;
	skpdId?: string;
	jenisNaskahId?: string | string[];
	kategori?: PenomoranKategori | PenomoranKategori[];
};

export type GetJenisNaskahParams = {
	page?: number;
	limit?: number;
	search?: string;
	sort?: string | string[];
	status?: number | number[];
	isTerpusat?: boolean;
};
