export type SatuanPerencanaanRow = {
	id: string;
	createdAt: string;
	updatedAt: string;
	status: number;
	createdBy: string;
	updatedBy: string;
	sipdId: number | null;
	syncAt: number | null;
	namaSatuan: string;
};

export type SatuanPerencanaanCreateInput = Pick<SatuanPerencanaanRow, 'namaSatuan'>;

export type SatuanPerencanaanUpdateInput =
	| { status: number }
	| Partial<SatuanPerencanaanCreateInput>;

export type SatuanPerencanaan = SatuanPerencanaanRow;

export type SatuanPerencanaanListItem = Pick<SatuanPerencanaanRow, 'id' | 'namaSatuan' | 'status'>;

export type GetSatuanParams = {
	page?: number;
	limit?: number;
	search?: string;
	status?: number;
	sort?: string | string[];
};
