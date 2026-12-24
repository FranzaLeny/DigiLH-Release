import type { dokumenPublik, kategoriDokumen } from './dokumen-publik.schema';

export type KategoriDokumenRow = typeof kategoriDokumen.$inferSelect;
export type NewKategoriDokumen = typeof kategoriDokumen.$inferInsert;

export type DokumenPublikRow = typeof dokumenPublik.$inferSelect;
export type NewDokumenPublik = typeof dokumenPublik.$inferInsert;

export type DokumenPublikDetail = DokumenPublikRow & { kategori?: KategoriDokumenRow | null };

export interface KategoriDokumenInput {
	nama: string;
	deskripsi?: string | null;
	urutan?: number;
	status?: number;
}

export type KategoriDokumenUpdateInput = Partial<KategoriDokumenInput>;

export interface DokumenPublikInput {
	kategoriId: string;
	judul: string;
	nomorDokumen?: string | null;
	tahun: string;
	deskripsi?: string | null;
	fileUrl: string;
	fileTipe?: string | null;
	fileUkuran?: string | null;
	fileSizeBytes?: number | null;
	apakahUnggulan?: boolean;
	publishedAt?: string | Date;
}

export type DokumenPublikUpdateInput = Partial<DokumenPublikInput> & { status?: number };

export interface DokumenPublikQueryFilter {
	search?: string;
	kategoriId?: string;
	tahun?: string;
	apakahUnggulan?: boolean;
	status?: number;
	page?: number;
	limit?: number;
}

export interface KategoriDokumenQueryFilter {
	search?: string;
	status?: number;
	page?: number;
	limit?: number;
	sort?: string | string[];
}
