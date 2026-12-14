export interface PaginationParams {
	tahun?: number;
	limit?: number;
	cursor?: number | null;
	search?: string;
}

export interface StagingItem {
	id: number;
	nama: string;
	status: string;
}
