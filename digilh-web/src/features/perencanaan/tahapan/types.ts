export type TahapanRow = {
	id: string;
	createdAt: string;
	updatedAt: string;
	status: number;
	createdBy: string;
	updatedBy: string;
	syncAt: number | null;
	namaTahap: string;
	statusTahap: string | null;
	tipeTahap: string | null;
};

export type Tahapan = TahapanRow & {
	createdByUser?: { name: string; username: string | null };
	updatedByUser?: { name: string; username: string | null };
};

export type TahapanCreateInput = CreateInput<TahapanRow, 'namaTahap'>;

export type TahapanUpdateInput = { status: number } | Partial<TahapanCreateInput>;

export type TahapanListItem = Pick<
	TahapanRow,
	'id' | 'namaTahap' | 'statusTahap' | 'tipeTahap' | 'status'
>;

export type GetTahapanParams = { limit?: number; page?: number; search?: string; status?: number };
