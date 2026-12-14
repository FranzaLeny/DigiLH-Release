// POST https://sipd-ri.kemendagri.go.id/api/renja/output_bl/load_data
export type ListOutputBlGiatByGiatSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_program: number;
	id_giat: number;
	id_unit: number;
	id_skpd: number;
	id_sub_skpd: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/output_bl/load_data
export type ListOutputBlGiatByGiatSipdResponse = {
	status: boolean;
	status_code: number;
	data: OutputBlGiatSipd[];
};

type OutputBlGiatSipd = {
	id_output_giat: number;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	kode_rpjm: string;
	kode_renstra: string;
	tolok_ukur: string;
	target: string;
	satuan: string;
	target_teks: string;
	nama_daerah?: string;
	nama_unit?: string;
	nama_skpd?: string;
	nama_sub_skpd?: string;
	nama_program?: string;
	nama_giat?: string;
};
// POST https://sipd-ri.kemendagri.go.id/api/renja/output_bl/list
export type ListOutputBlGiatByTahunDaerahSipdResponse = {
	status: boolean;
	status_code: number;
	data: OutputBlGiatByTahunDaerahSipd[];
};

type OutputBlGiatByTahunDaerahSipd = {
	id_output_giat: number;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	kode_rpjm: string;
	tolok_ukur: string;
	target: string;
	satuan: string;
	target_teks: string;
	kode_renstra: string;
};
