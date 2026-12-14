// POST https://sipd-ri.kemendagri.go.id/api/renja/output_sub_bl/load_data
export type ListOutputBlSubGiatBySubBlSipdPayload = {
	id_daerah: number;
	tahun: number;
	id_sub_bl: number;
	id_jadwal?: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/output_sub_bl/load_data
export type ListOutputBlSubGiatBySubBlSipdResponse = {
	status: boolean;
	status_code: number;
	data: OutputBlSubGiatBySubBlSipd[];
};

type OutputBlSubGiatBySubBlSipd = {
	id_output_bl: number;
	id_bl: number;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	tolak_ukur: string;
	target: string;
	satuan: string;
	target_teks: string;
	created_user: number;
	created_at: string;
	updated_user: number;
	updated_at: string;
	tolok_ukur_sub: string;
	target_sub: number;
	satuan_sub: string;
	target_sub_teks: string;
	id_sub_bl: number;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	id_sub_giat: number;
	nama_bl?: string | null;
	nama_daerah: string;
	nama_unit: string;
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

// POST https://sipd-ri.kemendagri.go.id/api/renja/output_sub_bl/list
export type ListOutputBlSubGiatByTahunDaerahSipdResponse = {
	status: boolean;
	status_code: number;
	data: OutputBlSubGiatByTahunDaerahSipd[];
};

type OutputBlSubGiatByTahunDaerahSipd = {
	id_output_bl: number;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	tolak_ukur: string;
	target: string;
	satuan: string;
	target_teks: string;
	created_user: number;
	created_at: string;
	id_sub_bl: number;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	id_sub_giat: number;
	nama_daerah: string;
	nama_unit: string;
	nama_skpd: string;
	nama_sub_skpd: string;
	updated_at: string;
};
