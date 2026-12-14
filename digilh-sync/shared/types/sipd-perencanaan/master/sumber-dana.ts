// POST https://sipd-ri.kemendagri.go.id/api/master/sumber_dana/list
export type ListSumberDanaSipdPayload = {
	tahun: number;
	id_daerah: number;
	length?: number;
	start?: number;
	deleted_data?: boolean;
};

// POST https://sipd-ri.kemendagri.go.id/api/master/sumber_dana/list
export type ListSumberDanaSipdResponse = {
	status: boolean;
	status_code: number;
	data: ListSumberDanaSipd;
};

type ListSumberDanaSipd = {
	recordsTotal: number;
	recordsFiltered: number;
	data: ItemSumberDanaSipd[];
};

type ItemSumberDanaSipd = {
	id_dana: number;
	tahun: number;
	id_daerah: number;
	kode_dana: string;
	nama_dana: string;
	id_unik?: string;
	is_locked: number;
	set_input: number;
	created_user: number;
	created_at: string;
	created_ip?: string;
	updated_user: number;
	updated_at?: string;
	updated_ip?: string;
	level?: string;
	status_aktif: boolean;
	set_prov: number;
	set_kab_kota: number;
	nama_dana_lama?: string;
	kunci_tahun?: number;
	mulai_tahun?: number;
	id_jns_dana?: number;
	id_type_dana?: number;
};
