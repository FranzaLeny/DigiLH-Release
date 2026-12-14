import type { berita, kategoriBerita } from './berita.schema';

export type BeritaRow = typeof berita.$inferSelect;
export type BeritaColumnKey = keyof BeritaRow;
export type BeritaInsert = typeof berita.$inferInsert;
export type BeritaInput = Omit<
	BeritaInsert,
	'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy' | 'views' | 'slug' | 'publishedAt'
> & { publishedAt?: string | Date | null };
export type BeritaUpdateInput = Partial<BeritaInput>;

export interface BeritaList {
	id: string;
	kategoriId: string;
	judul: string;
	slug: string;
	ringkasan: string;
	tags?: string[] | null;
	gambarSampul: string | null;
	captionGambar: string | null;
	waktuBaca?: string | null;
	penulis: string | null;
	apakahHeadline: boolean;
	views: number;
	status: number;
	publishedAt: Date | null;
	createdAt: Date;
	updatedAt: Date;
	kategori?: { id: string; nama: string; slug: string } | null;
}

export interface BeritaDetail extends BeritaRow {
	kategori?: { id: string; nama: string; slug: string } | null;
	createdByUser?: { name: string | null; username: string | null } | null;
	updatedByUser?: { name: string | null; username: string | null } | null;
	saranBerita?: BeritaList[];
}

export type KategoriBeritaRow = typeof kategoriBerita.$inferSelect;
export type KategoriBeritaColumnKey = keyof KategoriBeritaRow;
export type KategoriBeritaInsert = typeof kategoriBerita.$inferInsert;
export type KategoriBeritaInput = Omit<
	KategoriBeritaInsert,
	'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'updatedBy' | 'slug'
>;
export type KategoriBeritaUpdateInput = Partial<KategoriBeritaInput>;

export interface KategoriBeritaList {
	id: string;
	nama: string;
	slug: string;
	deskripsi: string | null;
	urutan: number;
	status: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface BeritaGenerateAiInput {
	namaKegiatan: string;
	waktuTempat?: string | null;
	penyelenggara?: string | null;
	pejabatTokoh?: string | null;
	tujuanAcara?: string | null;
	peserta?: string | null;
	kutipanPimpinan?: string | null;
	tindakLanjut?: string | null;
	catatanTambahan?: string | null;
}

export interface BeritaTipTapNode {
	type: string;
	attrs?: Record<string, unknown>;
	content?: Array<BeritaTipTapNode | { type: 'text'; text: string }>;
}

export interface BeritaTipTapDoc {
	type: 'doc';
	content: BeritaTipTapNode[];
}

export interface BeritaGenerateAiOutput {
	judul: string;
	waktuBaca: string;
	ringkasan: string;
	tags: string[];
	captionGambar: string;
	konten: BeritaTipTapDoc;
}
