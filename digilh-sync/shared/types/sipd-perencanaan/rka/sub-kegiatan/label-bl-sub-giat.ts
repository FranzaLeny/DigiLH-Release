// GET https://sipd-ri.kemendagri.go.id/api/master/label_kokab/view/{id_label}/{tahun}/{id_daerah}
export type ViewLabelKabKotaSipdResponse = {
	status: boolean;
	status_code: number;
	data: ItemLabelKabKotaViewSipd[];
};

type ItemLabelKabKotaViewSipd = {
	id_label_kokab: number;
	tahun: number;
	id_daerah: number;
	nama_label: string;
	id_unik: string;
	is_locked: number;
	created_user: number;
	created_at: string;
	created_ip?: string | null;
	updated_user: number;
	updated_at: string;
	updated_ip?: string | null;
};

// GET https://sipd-ri.kemendagri.go.id/api/master/label_prov/view/{id_label}/{tahun}/{id_daerah}
export type ViewLabelProvSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	data: ItemLabelProvSipd[];
};

type ItemLabelProvSipd = {
	id_label_prov: number;
	tahun: number;
	id_daerah: number;
	nama_label: string;
	id_unik: string;
	is_locked: number;
	created_user: number;
	created_at: string;
	created_ip?: string | null;
	updated_user: number;
	updated_at: string;
	updated_ip?: string | null;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/label_sub_bl/load_data
export type ListLabelBlSubGiatBySubBlSipdPayload = {
	id_daerah: number;
	tahun: number;
	id_sub_bl: number;
	id_jadwal?: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/label_sub_bl/load_data
export type ListLabelBlSubGiatBySubBlSipdResponse = {
	status: boolean;
	status_code: number;
	data: LabelBlSubGiatBySubBlSipd[];
};

type LabelBlSubGiatBySubBlSipd = {
	id_label_bl: number;
	id_bl: number;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	id_label_pusat: number;
	id_label_prov: number;
	id_label_kokab: number;
	created_user: number;
	created_at: string;
	updated_user: number;
	updated_at: string;
	id_sub_bl: number;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	id_sub_giat: number;
	nama_bl?: string | null;
	nama_daerah: string;
	nama_unit: string;
	nama_label_pusat: string;
	nama_label_prov: string;
	nama_label_kokab: string;
	nama_sub_bl?: string | null;
	nama_skpd: string;
	nama_sub_skpd: string;
	nama_program: string;
	nama_giat: string;
	nama_sub_giat: string;
	kode_daerah?: string | null;
	kode_unit?: string | null;
	kode_skpd?: string | null;
	kode_sub_skpd?: string | null;
	kode_program?: string | null;
	kode_giat?: string | null;
	kode_sub_giat?: string | null;
	id_jadwal?: number | null;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/label_bl/list
export type ListLabelBlSubGiatByTahunDaerahSipdResponse = {
	status: boolean;
	status_code: number;
	data: LabelBlSubGiatByTahunDaerahSipd[];
};

type LabelBlSubGiatByTahunDaerahSipd = {
	id_label_bl: number;
	tahun: number;
	id_daerah: number;
	id_label_prov: number;
	id_label_kokab: number;
	created_at: string;
	updated_at: string;
	id_sub_bl: number;
	id_label_pusat: number;
};
