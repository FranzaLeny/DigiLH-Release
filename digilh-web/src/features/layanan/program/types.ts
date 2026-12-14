export type ProgramRow = {
	id: string;
	judul: string;
	slug: string;
	kategori: string;
	highlight: string;
	ringkasan: string;
	deskripsi?: string | null;
	gambarSampul?: string | null;
	targetWilayah?: string | null;
	urutan: number;
	status: number;
	createdBy?: string | null;
	updatedBy?: string | null;
	createdAt?: string;
	updatedAt?: string;
};

export type ProgramItem = ProgramRow;
export type ProgramListItem = ProgramRow;

export type Program = ProgramRow & {
	createdByUser?: { name: string; username: string | null } | null;
	updatedByUser?: { name: string; username: string | null } | null;
};

export type ProgramFilter = {
	kategori?: string;
	search?: string;
	status?: number | number[];
	limit?: number;
	page?: number;
};

export type ProgramCreateInput = {
	judul: string;
	kategori: string;
	highlight: string;
	ringkasan: string;
	deskripsi?: string | null;
	gambarSampul?: string | null;
	targetWilayah?: string | null;
	urutan?: number | null;
	status?: number | null;
};

export type ProgramUpdateInput = Partial<ProgramCreateInput>;

export type GetProgramParams = ProgramFilter;

export type GetOneProgramParams = Record<
	string,
	string | number | boolean | (string | number | boolean)[] | null | undefined
>;
