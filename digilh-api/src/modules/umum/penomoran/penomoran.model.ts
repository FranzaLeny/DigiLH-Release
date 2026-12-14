import type { KATEGORI_SURAT } from '@core/constants/surat';

import type { penomoran } from './penomoran.schema';

export type PenomoranKategori = (typeof KATEGORI_SURAT)[number];
export type PenomoranRow = typeof penomoran.$inferSelect;
export type PenomoranColumnKey = keyof PenomoranRow;

export type PenomoranList = Pick<
	PenomoranRow,
	| 'id'
	| 'status'
	| 'nama'
	| 'updatedBy'
	| 'deskripsi'
	| 'jenisNaskahId'
	| 'kategori'
	| 'nomorUrut'
	| 'tahun'
	| 'keterangan'
	| 'skpdId'
	| 'kode'
	| 'template'
	| 'kodeSkpd'
	| 'tanggalTerakhir'
>;

export type PenomoranInsert = typeof penomoran.$inferInsert;
export type PenomoranInput = Omit<
	PenomoranInsert,
	'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt' | 'status'
>;

export type PenomoranUpdateInput = Partial<
	Pick<
		PenomoranInsert,
		| 'jenisNaskahId'
		| 'kategori'
		| 'tahun'
		| 'skpdId'
		| 'nama'
		| 'nomorUrut'
		| 'deskripsi'
		| 'keterangan'
		| 'status'
		| 'kode'
		| 'template'
		| 'kodeSkpd'
		| 'tanggalTerakhir'
	>
>;

export interface PenomoranCopyInput {
	tahunSumber: number;
	tahunTujuan: number;
	skpdId?: string;
}

export interface PenomoranDetail {
	skpdId: string;
	status: number;
	tahun: number;
	id: string;
	nama: string;
	createdAt: Date;
	updatedAt: Date;
	createdBy: string;
	updatedBy: string;
	jenisNaskahId: string;
	kategori: PenomoranKategori;

	nomorUrut: number;
	deskripsi: string | null;
	keterangan: string | null;
	kode: string | null;
	template: string | null;
	kodeSkpd: string | null;
	tanggalTerakhir: string | null;
	skpd: {
		status: number;
		kode: string;
		skpdId: string | null;
		nama: string;
		singkatan: string | null;
	};
	createdByUser: { skpdId: string | null; name: string };
	updatedByUser: { skpdId: string | null; name: string };
	jenisNaskah: {
		id: string;
		nama: string;
		kode: string | null;
		isTerpusat: boolean;
		status: number;
	};
}
