// POST https://sipd-ri.kemendagri.go.id/api/master/urusan/list
export type ListUrusanSipdPayload = {
	tahun: number;
	id_daerah: number;
	length?: number;
	start?: number;
};
// POST https://sipd-ri.kemendagri.go.id/api/master/urusan/list
export type ListUrusanSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	data: ListUrusanSipdResponseData;
};

export type ListUrusanSipdResponseData = {
	recordsTotal: number;
	recordsFiltered: number;
	data: ItemUrusanSipd[];
};

export type ItemUrusanSipd = {
	id_urusan: number;
	tahun: number;
	id_daerah: number;
	kode_urusan: string;
	nama_urusan: string;
	id_unik: string;
	is_locked: number;
};
