export type LabTitikPantauRow = {
	id: string;
	nama: string;
	alamat: string;
	latitude: string | null;
	longitude: string | null;
	status: number;
	createdAt: string;
	updatedAt: string;
	createdBy?: string | null;
	updatedBy?: string | null;
};

export type LabTitikPantauDetail = LabTitikPantauRow;
export type LabTitikPantauListItem = LabTitikPantauRow;

export type LabTitikPantauCreateInput = {
	nama: string;
	alamat: string;
	latitude?: string | null;
	longitude?: string | null;
};

export type LabTitikPantauUpdateInput = Partial<LabTitikPantauCreateInput> & { status?: number };

export type GetLabTitikPantauListParams = {
	status?: number;
	search?: string;
	page?: number;
	limit?: number;
	sort?: string | string[];
};
