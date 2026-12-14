export type PerencanaanEntityKey =
	| 'akun'
	| 'sumberDana'
	| 'satuan'
	| 'standarHarga'
	| 'tahapan'
	| 'jadwal'
	| 'urusan'
	| 'bidangUrusan'
	| 'daerah'
	| 'skpd'
	| 'rkaSkpd'
	| 'rkaPendapatan'
	| 'rkaGiat'
	| 'rkaGiatCapaian'
	| 'rkaGiatOutput'
	| 'rkaGiatHasil'
	| 'rkaSubGiatAktif'
	| 'rkaSubGiatDana'
	| 'rkaSubGiatLokasi'
	| 'rkaSubGiatOutput'
	| 'rkaSubGiatLabel'
	| 'rkaSubGiatTag'
	| 'rkaSubGiatKetRinci'
	| 'rkaSubGiatSubsRinci'
	| 'rkaRinci'
	| 'rkaPembiayaan';

export type StagingStatusSummary = {
	total: number;
	newCount: number;
	updatedCount: number;
	syncedCount: number;
};

export interface GetStagingStatusSummaryParams {
	entity: PerencanaanEntityKey;
	tahun?: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
	tipeStandarHarga?: string;
}

export interface CompareItem {
	id: number;
	kode: string;
	nama: string;
	status: string;
	info?: string;
}

export interface EntityActionFilterValues {
	tahun: number;
	idJadwal?: number;
	idSkpd?: number;
	idSubGiat?: number;
	tipeStandarHarga?: 'SSH' | 'HSPK' | 'ASB' | 'SBU' | 'ALL';
	syncStatus?: 'new_updated' | 'all';
}

export interface GetStagingCompareItemsParams extends GetStagingStatusSummaryParams {
	statusFilter?: 'all' | 'unSynced' | 'new' | 'updated' | 'synced';
	limit?: number;
}

export type StagingCompareItemsResult = { items: CompareItem[]; summary: StagingStatusSummary };
