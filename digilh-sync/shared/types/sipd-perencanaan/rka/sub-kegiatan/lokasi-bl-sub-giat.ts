// POST https://sipd-ri.kemendagri.go.id/api/renja/lokasi_sub_bl/load_data
export type ListLokasiBlSubGiatBySubBlSipdPayload = {
	id_daerah: number;
	tahun: number;
	id_sub_bl: number;
	id_jadwal?: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/lokasi_sub_bl/load_data
export type ListLokasiBlSubGiatBySubBlSipdResponse = {
	status: boolean;
	status_code: number;
	data: LokasiBlSubGiatBySubBlSipd[];
};

type LokasiBlSubGiatBySubBlSipd = {
	id_detil_lokasi: number;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	id_bl: number;
	id_sub_bl: number;
	id_kab_kota: number;
	id_camat: number;
	id_lurah: number;
	created_user: number;
	created_at: string;
	updated_user: number;
	updated_at: string;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	id_sub_giat: number;
	nama_daerah: string;
	nama_unit: string;
	nama_bl?: string | null;
	nama_sub_bl?: string | null;
	nama_kab_kota: string;
	nama_camat: string;
	nama_lurah: string;
	nama_skpd?: string | null;
	nama_sub_skpd?: string | null;
	nama_program?: string | null;
	nama_giat?: string | null;
	nama_sub_giat?: string | null;
	kode_daerah?: string | null;
	kode_kab_kota?: string | null;
	kode_camat?: string | null;
	kode_lurah?: string | null;
	kode_skpd?: string | null;
	kode_sub_skpd?: string | null;
	kode_program?: string | null;
	kode_giat?: string | null;
	kode_sub_giat?: string | null;
	id_jadwal?: number | null;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/lokasi_sub_bl/list
export type ListLokasiBlSubGiatByTahunDaerahSipdResponse = {
	status: boolean;
	status_code: number;
	data: LokasiBlSubGiatByTahunDaerahSipd[];
};

type LokasiBlSubGiatByTahunDaerahSipd = {
	id_detil_lokasi: number;
	tahun: number;
	id_daerah: number;
	created_at: string;
	updated_at: string;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	id_sub_giat: number;
	id_kab_kota: number;
	id_camat: number;
	id_lurah: number;
	id_sub_bl: number;
};
