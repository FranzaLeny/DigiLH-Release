export type PangkatGolonganRow = {
	status: number;
	createdAt: string;
	updatedAt: string;
	createdBy: string;
	updatedBy: string;
	kode: string;
	keterangan: string | null;
	pangkat: string | null;
	golongan: string;
	ruang: string | null;
};

export type PangkatGolonganCreateInput = CreateInput<PangkatGolonganRow, 'kode' | 'golongan'>;

export type PangkatGolonganUpdateInput = { status: number } | Partial<PangkatGolonganCreateInput>;

export type PangkatGolonganListItem = Pick<
	PangkatGolonganRow,
	'kode' | 'pangkat' | 'golongan' | 'ruang' | 'createdBy' | 'status' | 'keterangan'
>;

export type PangkatGolongan = PangkatGolonganRow & {
	createdByUser: { name: string; username: string | null };
	updatedByUser: { name: string; username: string | null };
};

export type GetPangkatGolonganParams = {
	search?: string;
	limit?: number;
	page?: number;
	status?: number | number[];
};

export type GetOnePangkatGolonganParams = Record<string, never>;
