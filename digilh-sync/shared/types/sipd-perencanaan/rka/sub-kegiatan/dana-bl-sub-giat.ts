// POST https://sipd-ri.kemendagri.go.id/api/renja/dana_sub_bl/get_by_id_sub_bl
export type ListDanaBlSubGiatBySubBlSipdPayload = {
	id_daerah: number;
	tahun: number;
	id_sub_bl: number;
	id_jadwal?: number;
	is_anggaran?: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/dana_sub_bl/get_by_id_sub_bl
export type ListDanaBlSubGiatBySubBlSipdResponse = {
	status: boolean;
	status_code: number;
	data: DanaBlSubGiatBySubBlSipd[];
};

type DanaBlSubGiatBySubBlSipd = {
	id_dana_sub_bl: number;
	id_unik: string;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	id_bl: number;
	id_sub_bl: number;
	id_dana: string;
	created_user: number;
	created_at: string;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	id_sub_giat: number;
	pagu_dana: number;
	nama_daerah?: string | null;
	nama_unit?: string | null;
	nama_bl?: string | null;
	nama_sub_bl?: string | null;
	nama_dana: string;
	nama_skpd?: string | null;
	nama_sub_skpd?: string | null;
	nama_program?: string | null;
	nama_giat?: string | null;
	nama_sub_giat?: string | null;
	kode_dana: string;
	kode_unit?: string | null;
	kode_sub_skpd?: string | null;
	kode_program?: string | null;
	kode_giat?: string | null;
	kode_sub_giat?: string | null;
	id_jadwal?: number | null;
	is_locked: string;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/dana_sub_bl/get_by_id_sub_bl
export type ListDanaBlSubGiatByTahunDaerahSipdResponse = {
	status: boolean;
	status_code: number;
	data: DanaBlSubGiatByTahunDaerahSipd[];
};

type DanaBlSubGiatByTahunDaerahSipd = {
	id_dana_sub_bl: number;
	id_unik: string;
	tahun: number;
	id_daerah: number;
	id_sub_bl: number;
	id_dana: number;
	created_at: string;
	pagu_dana: number;
	nama_dana: string;
	kode_dana: string;
};
