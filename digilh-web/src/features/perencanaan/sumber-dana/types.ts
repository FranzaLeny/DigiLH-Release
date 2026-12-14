export type SumberDanaRow = {
	id: string;
	createdAt: string;
	updatedAt: string;
	status: number;
	createdBy: string;
	updatedBy: string;
	sipdDaerahId: number | null;
	sipdId: number | null;
	sipdJnsDanaId: number | null;
	level: number;
	setInput: number;
	setKabKota: number;
	setProv: number;
	syncAt: number | null;
	kodeDana: string;
	namaDana: string;
	sipdTypeDanaId: number | null;
};

export type SumberDana = SumberDanaRow & { tahun?: number[] };

export type SumberDanaCreateInput = CreateInput<
	SumberDanaRow,
	'kodeDana' | 'namaDana' | 'level'
> & { tahun: number[] };

export type SumberDanaUpdateInput = { status: number } | Partial<SumberDanaCreateInput>;

export type SumberDanaListItem = Pick<
	SumberDanaRow,
	'id' | 'kodeDana' | 'namaDana' | 'level' | 'setInput' | 'status'
>;

export type GetSumberDanaParams = {
	page?: number;
	limit?: number;
	search?: string;
	tahun?: number;
	level?: number;
	kodeDana?: string;
	status?: number;
	setInput?: number;
	setKabKota?: number;
	setProv?: number;
	sort?: string | string[];
};
