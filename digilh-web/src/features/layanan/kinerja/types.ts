export type KinerjaRow = {
	id: string;
	kode: string;
	judul: string;
	deskripsi: string;
	nilai: string;
	nilaiNumerik?: number | string | null;
	satuan: string;
	statusLabel: string;
	statusColor: string;
	targetNilai?: string | null;
	periode: string;
	sumberData: string;
	urutan: number;
	status: number;
	createdBy?: string | null;
	updatedBy?: string | null;
	createdAt?: string;
	updatedAt?: string;
};

export type KinerjaCreateInput = {
	kode: string;
	judul: string;
	deskripsi: string;
	nilai: string;
	nilaiNumerik?: number | null;
	satuan: string;
	statusLabel: string;
	statusColor: string;
	targetNilai?: string | null;
	periode: string;
	sumberData?: string | null;
	urutan?: number | null;
	status?: number | null;
};

export type KinerjaUpdateInput = Partial<KinerjaCreateInput>;

export type KinerjaListItem = KinerjaRow;

export type Kinerja = KinerjaRow & {
	createdByUser?: { name: string; username: string | null } | null;
	updatedByUser?: { name: string; username: string | null } | null;
};

export type GetKinerjaParams = {
	search?: string;
	limit?: number;
	page?: number;
	status?: number | number[];
};

export type GetOneKinerjaParams = Record<
	string,
	string | number | boolean | (string | number | boolean)[] | null | undefined
>;
