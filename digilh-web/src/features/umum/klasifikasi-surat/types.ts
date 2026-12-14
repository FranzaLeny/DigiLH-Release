import type { PenomoranKategori } from '../penomoran/types';

export type SuratKlasifikasiRow = {
	id: string;
	createdBy: string;
	updatedAt: string;
	updatedBy: string;
	createdAt: string;
	status: number;
	nama: string;
	kode: string;
	keterangan: string | null;
	kodefikasi: string | null;
	pertimbangan: string | null;
	parentId: string | null;
	kategori: PenomoranKategori[];
};

export type SuratKlasifikasiCreateInput = CreateInput<SuratKlasifikasiRow, 'kode' | 'nama'>;

export type SuratKlasifikasiUpdateInput = { status: number } | Partial<SuratKlasifikasiCreateInput>;

export type SuratKlasifikasiListItem = Pick<
	SuratKlasifikasiRow,
	| 'id'
	| 'kode'
	| 'nama'
	| 'createdBy'
	| 'status'
	| 'parentId'
	| 'keterangan'
	| 'pertimbangan'
	| 'kategori'
>;

export type SuratKlasifikasi = SuratKlasifikasiRow & {
	createdByUser: { name: string; username: string | null };
	updatedByUser: { name: string; username: string | null };
	parent?: SuratKlasifikasiListItem | null;
};

export type GetSuratKlasifikasiParams = {
	search?: string;
	limit?: number;
	page?: number;
	status?: number | number[];
	parentId?: string;
	kategori?: PenomoranKategori | PenomoranKategori[];
};

export type GetOneSuratKlasifikasiParams = Record<string, never>;
