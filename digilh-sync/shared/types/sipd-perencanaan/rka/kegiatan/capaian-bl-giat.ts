// POST https://sipd-ri.kemendagri.go.id/api/renja/capaian_bl/load_data
export type ListCapaianBlGiatByGiatSipdPayload = {
	id_daerah: number;
	tahun: number;
	id_unit: number;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/capaian_bl/load_data
export type ListCapaianBlGiatByGiatSipdResponse = {
	status: boolean;
	status_code: number;
	data: CapaianBlGiatSipd[];
};

type CapaianBlGiatSipd = {
	id_capaian_bl: number;
	id_bl: number;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	tolak_ukur: string;
	target: string;
	satuan: string;
	target_teks: string;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	kode_rpjm: string;
	nama_daerah?: string | null;
	nama_unit?: string | null;
	nama_skpd?: string | null;
	nama_sub_skpd?: string | null;
	nama_program?: string | null;
	nama_giat?: string | null;
};
// POST https://sipd-ri.kemendagri.go.id/api/renja/capaian_bl/list
export type ListCapaianBlGiatByTahunDaerahSipdResponse = {
	status: boolean;
	status_code: number;
	data: CapaianBlGiatByTahunDaerahSipd[];
};

type CapaianBlGiatByTahunDaerahSipd = {
	tahun: number;
	id_daerah: number;
	id_unit: number;
	tolak_ukur: string;
	target: string;
	satuan: string;
	target_teks: string;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	kode_rpjm: string;
};
