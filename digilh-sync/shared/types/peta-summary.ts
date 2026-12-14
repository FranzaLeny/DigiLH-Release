export type PetaEntityKey = 'jadwal' | 'skpd' | 'blSubGiat' | 'rak' | 'spj';

export type PetaStagingStatusSummary = {
	total: number;
	newCount: number;
	updatedCount: number;
	syncedCount: number;
};

export interface GetPetaStagingStatusSummaryParams {
	entity: PetaEntityKey;
	tahun?: number;
	idJadwal?: number;
	idJadwalPeta?: number;
	idSkpd?: number;
	bulan?: number;
}

export interface PetaCompareItem {
	id: number;
	kode: string;
	nama: string;
	status: string;
	info?: string;
}

export interface PetaEntityActionFilterValues {
	tahun: number;
	idJadwal?: number;
	idJadwalPeta?: number;
	idSkpd?: number;
	bulan?: number;
	syncStatus?: 'new_updated' | 'all';
}

export interface GetPetaStagingCompareItemsParams extends GetPetaStagingStatusSummaryParams {
	statusFilter?: 'all' | 'unSynced' | 'new' | 'updated' | 'synced';
	limit?: number;
}

export type PetaStagingCompareItemsResult = {
	items: PetaCompareItem[];
	summary: PetaStagingStatusSummary;
};
