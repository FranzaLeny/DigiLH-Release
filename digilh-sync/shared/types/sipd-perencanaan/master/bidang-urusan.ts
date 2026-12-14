// POST https://sipd-ri.kemendagri.go.id/api/master/bidang_urusan/list
export type ListBidangUrusanSipdPayload = {
	tahun: number;
	id_daerah: number;
	length?: number;
	start?: number;
};
// POST https://sipd-ri.kemendagri.go.id/api/master/bidang_urusan/list
export type ListBidangUrusanSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	data: _ListBidangUrusanSipdResponseData;
};

type _ListBidangUrusanSipdResponseData = {
	recordsTotal: number;
	recordsFiltered: number;
	data: ItemBidangUrusanSipd[];
};

type ItemBidangUrusanSipd = {
	id_bidang_urusan: number;
	tahun: number;
	id_daerah: number;
	id_urusan: number;
	id_fungsi: number;
	kode_bidang_urusan: string;
	nama_bidang_urusan: string;
	id_unik?: string;
	is_locked: number;
	created_user?: string;
	created_at?: string;
	created_ip?: string;
	updated_user?: string;
	updated_at?: string;
	updated_ip?: string;
	set_prov: number;
	set_kab_kota: number;
	id_daerah_khusus?: string;
	bidang_urusan_alias: string;
};
