export type KategoriDokumenRow = {
	id: string;
	nama: string;
	slug: string;
	deskripsi: string | null;
	urutan: number;
	status: number;
	createdAt: string;
	updatedAt: string;
	createdBy?: string | null;
	updatedBy?: string | null;
};

export type DokumenPublikRow = {
	id: string;
	kategoriId: string;
	judul: string;
	slug: string;
	nomorDokumen: string | null;
	tahun: string;
	deskripsi: string | null;
	fileUrl: string;
	fileTipe: string | null;
	fileUkuran: string | null;
	fileSizeBytes: number | null;
	downloadCount: number;
	apakahUnggulan: boolean;
	status: number;
	publishedAt: string;
	createdAt: string;
	updatedAt: string;
	createdBy?: string | null;
	updatedBy?: string | null;
};

export type DokumenPublikDetail = DokumenPublikRow & { kategori?: KategoriDokumenRow | null };

export type DokumenPublikListItem = DokumenPublikDetail;

export type DokumenPublikFilter = {
	search?: string;
	kategoriId?: string;
	tahun?: string;
	apakahUnggulan?: boolean;
	status?: number;
	page?: number;
	limit?: number;
};
export type DokumenPublikCreateInput = {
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
};

export type DokumenPublikUpdateInput = Partial<DokumenPublikCreateInput & { status: number }>;

export type GetDokumenPublikParams = {
	status?: number;
	kategoriId?: string;
	tahun?: string;
	apakahUnggulan?: boolean;
	search?: string;
	page?: number;
	limit?: number;
};

export type GetOneDokumenPublikParams = { id?: string };

export type KategoriDokumenInput = {
	nama: string;
	slug?: string;
	deskripsi?: string | null;
	urutan?: number;
	status?: number;
};

export type KategoriDokumenUpdateInput = Partial<KategoriDokumenInput>;
