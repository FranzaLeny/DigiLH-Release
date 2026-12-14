import type { InputCreateSchema, InputUpdateSchema } from './schema';

export type KategoriBerita = {
	id: string;
	nama: string;
	slug: string;
	deskripsi?: string | null;
	urutan: number;
	status: number;
	createdAt: string;
	updatedAt: string;
};

export type BeritaListItem = {
	id: string;
	kategoriId: string;
	judul: string;
	slug: string;
	ringkasan: string;
	waktuBaca?: string | null;
	tags?: string[] | null;
	gambarSampul: string | null;
	captionGambar: string | null;
	penulis: string | null;
	apakahHeadline: boolean;
	views: number;
	status: number;
	publishedAt: string | null;
	createdAt: string;
	updatedAt: string;
	kategori?: { id: string; nama: string; slug: string } | null;
};

export type Berita = BeritaListItem & {
	konten: Record<string, unknown>;
	lampiran?: string | null;
	createdByUser?: { name: string; username: string } | null;
	updatedByUser?: { name: string; username: string } | null;
};

export type BeritaCreateInput = InputCreateSchema;
export type BeritaUpdateInput = InputUpdateSchema & { status?: number };

export type KategoriBeritaInput = {
	nama: string;
	slug?: string;
	deskripsi?: string | null;
	urutan?: number;
};

export type KategoriBeritaUpdateInput = Partial<KategoriBeritaInput> & { status?: number };

export type BeritaQueryFilter = {
	page?: number;
	limit?: number;
	search?: string;
	kategoriId?: string;
	tag?: string;
	status?: number | number[];
	apakahHeadline?: boolean;
	sort?: string | string[];
};

export type GetBeritaListResponse = ResApiWithPagination<BeritaListItem>;

export type BeritaAiGeneratedResult = {
	judul: string;
	waktuBaca: string;
	ringkasan: string;
	tags: string[];
	captionGambar: string;
	konten: Record<string, unknown>;
};
