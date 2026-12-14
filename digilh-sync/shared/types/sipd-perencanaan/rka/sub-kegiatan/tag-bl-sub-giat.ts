// POST https://sipd-ri.kemendagri.go.id/api/renja/tag_sub_bl/load_data
export type ListTagBlSubGiatBySubBlSipdPayload = {
	id_daerah: number;
	tahun: number;
	id_sub_bl: number;
	id_jadwal?: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/tag_sub_bl/load_data
export type ListTagBlSubGiatBySubBlSipdResponse = {
	status: boolean;
	status_code: number;
	data: TagBlSubGiatBySubBlSipd[];
};

type TagBlSubGiatBySubBlSipd = {
	created_user: number;
	id_bl: number;
	id_daerah: number;
	id_giat: number;
	id_jadwal?: number | null;
	id_label_giat: number;
	id_program: number;
	id_skpd: number;
	id_sub_bl: number;
	id_sub_giat: number;
	id_sub_skpd: number;
	id_tag_bl: number;
	id_unit: number;
	nama_label_giat: string;
	tahun: number;
	updated_user: number;
	updated_at?: string | null;
	created_at?: string | null;
};
// POST https://sipd-ri.kemendagri.go.id/api/renja/tag_sub_bl/list
export type ListTagBlSubGiatByTahunDaerahSipdResponse = {
	status: boolean;
	status_code: number;
	data: TagBlSubGiatByTahunDaerahSipd[];
};

type TagBlSubGiatByTahunDaerahSipd = {
	id_daerah: number;
	id_sub_bl: number;
	id_label_giat: number;
	nama_label_giat: string;
};
