export type LayananPublikRow = {
	id: string;
	nama: string;
	deskripsi: string;
	url?: string | null;
	sasaran?: string | null;
	waktuProses?: string | null;
	persyaratan?: string[] | null;
	prosedur?: string[] | null;
	actionLabel?: string | null;
	kontak?: string | null;
	urutan?: number | null;
	status: number;
	createdBy?: string | null;
	updatedBy?: string | null;
	createdAt?: string;
	updatedAt?: string;
};

export type LayananPublikListItem = LayananPublikRow;

export type LayananPublik = LayananPublikRow & {
	createdByUser?: { name: string; username: string | null } | null;
	updatedByUser?: { name: string; username: string | null } | null;
};

export type LayananPublikCreateInput = {
	nama: string;
	deskripsi: string;
	url?: string | null;
	sasaran?: string | null;
	waktuProses?: string | null;
	persyaratan?: string[] | null;
	prosedur?: string[] | null;
	actionLabel?: string | null;
	kontak?: string | null;
	urutan?: number | null;
	status?: number | null;
};

export type LayananPublikUpdateInput = Partial<LayananPublikCreateInput>;

export type LayananPublikInput = LayananPublikCreateInput;

export type GetLayananPublikParams = {
	search?: string;
	limit?: number;
	page?: number;
	status?: number | number[];
};

export type GetOneLayananPublikParams = Record<
	string,
	string | number | boolean | (string | number | boolean)[] | null | undefined
>;
