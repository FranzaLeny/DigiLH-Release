// POST https://sipd-ri.kemendagri.go.id/api/renja/hasil_bl/load_data
export type ListHasilBlGiatByGiatSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_program: number;
	id_giat: number;
	id_unit: number;
	id_skpd: number;
	id_sub_skpd: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/hasil_bl/load_data
export type ListHasilBlGiatByGiatSipdResponse = {
	status: boolean;
	status_code: number;
	data: HasilBlGiatSipd[];
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/hasil_bl/list
export type ListHasilBlGiatByTahunDaerahSipdResponse = {
	status: boolean;
	status_code: number;
	data: HasilBlGiatSipd[];
};

export type HasilBlGiatSipd = {
	id_hasil_bl: number;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	tolak_ukur: string;
	target: number;
	satuan: string;
	target_teks: string;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	created_user: number;
	created_at: string;
	updated_user: number;
	updated_at: string | null;
	id_bl: number; // but allways 0
	id_sub_bl: number; // but allways 0
	tolok_ukur_sub: string; // but allways empty string;
	target_sub_teks: string; // but allways empty string;
	// all sub are empty or null
	target_sub?: number | null;
	satuan_sub?: string | null;
	nama_bl?: string | null;
	nama_daerah?: string | null;
	nama_unit?: string | null;
	nama_sub_bl?: string | null;
	nama_skpd?: string | null;
	nama_sub_skpd?: string | null;
	nama_program?: string | null;
	nama_giat?: string | null;
	kode_daerah?: string | null;
	kode_unit?: string | null;
	kode_skpd?: string | null;
	kode_sub_skpd?: string | null;
	kode_program?: string | null;
	kode_giat?: string | null;
};
