import type { PangkatGolonganListItem } from '../pangkat-golongan/types';
import type { SkpdListItem } from '../skpd/types';

export type JenisPegawai = 'PNS' | 'PPPK' | 'NON_ASN';

export type PegawaiRow = {
	id: string;
	skpdId: string;
	status: number;
	nama: string;
	createdAt: string;
	updatedAt: string;
	createdBy: string;
	updatedBy: string;
	namaSkpd: string;
	instansi: string;
	jenisPegawai: 'PNS' | 'PPPK' | 'NON_ASN';
	jenisKelamin: 'L' | 'P';
	namaTanpaGelar: string;
	nip: string | null;
	gelarBelakang: string | null;
	gelarDepan: string | null;
	nik: string | null;
	alamat: string | null;
	jabatan: string | null;
	kodePangkatGolongan: string | null;
	eselon: number | null;
	isAsn: number;
	tempatLahir: string | null;
	tanggalLahir: string | null;
	tanggalAsn: string | null;
	isTtd: number;
};

export type PegawaiCreateInput = CreateInput<PegawaiRow>;

export type PegawaiUpdateInput = { status: number } | Partial<PegawaiRow>;

export type PegawaiListItem = {
	id: string;
	skpdId: string | null;
	status: number;
	namaSkpd: string;
	nama: string;
	createdBy: string;
	instansi: string;
	jenisPegawai: 'PNS' | 'PPPK' | 'NON_ASN';
	jenisKelamin: 'L' | 'P';
	nip: string | null;
	jabatan: string | null;
	kodePangkatGolongan: string | null;
	eselon: number | null;
	isAsn: number;
	tempatLahir: string;
	tanggalLahir: string | null;
};

export type Pegawai = PegawaiRow & {
	pangkatGolongan?: PangkatGolonganListItem;
	createdByUser: { name: string; username: string | null };
	updatedByUser: { name: string; username: string | null };
	skpd: SkpdListItem;
};

export type GetOnePegawaiParams = Record<string, never>;

export type GetPegawaiParams = {
	search?: string;
	limit?: number;
	page?: number;
	status?: number | number[];
	isTtd?: number;
	skpdId?: string | string[];
	sort?: string | string[];
};
