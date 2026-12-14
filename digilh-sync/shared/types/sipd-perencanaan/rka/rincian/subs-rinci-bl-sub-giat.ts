// POST https://sipd-ri.kemendagri.go.id/api/renja/subs_sub_bl/list
export type ListSubsRinciBlSubGiatSipdPayload = { tahun: number; id_daerah: number };

// POST https://sipd-ri.kemendagri.go.id/api/renja/subs_sub_bl/list
export type ListSubsRinciBlSubGiatSipdResponse = {
	status: boolean;
	status_code: number;
	data: ListSubsRinciBlSubGiatByTahunDaerahSipdResponse[];
};

export type ListSubsRinciBlSubGiatByTahunDaerahSipdResponse = {
	status: boolean;
	status_code: number;
	data: SubsRinciBlSubGiatByTahunDaerahSipd[];
};

type SubsRinciBlSubGiatByTahunDaerahSipd = {
	id_subs_sub_bl: number;
	id_sub_bl: number;
	id_unik: string;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	subs_bl_teks: string;
	is_paket: number;
	created_at: string;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	id_sub_giat: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/subs_sub_bl/load_data
export type ListSubsRinciBlSubGiatByIdSblSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_subs_sub_bl: number;
	is_paket: 0 | 1 | 2 | 3;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/subs_sub_bl/load_data
export type ListSubsRinciBlSubGiatByIdSblSipdResponse = {
	status: boolean;
	status_code: number;
	data: SubsRinciBlSubGiatSipd[];
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/subs_sub_bl/view
export type SubsRinciBlSubGiatSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_sub_bl: number;
	id_subs_sub_bl: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/subs_sub_bl/view
export type SubsRinciBlSubGiatSipdResponse = {
	status: boolean;
	status_code: number;
	data: SubsRinciBlSubGiatSipd[];
};

type SubsRinciBlSubGiatSipd = {
	id_subs_sub_bl: number;
	id_bl: number;
	id_sub_bl: number;
	id_unik: string;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	subs_bl_teks: string;
	is_paket: number;
	id_jenis_barjas: number;
	id_metode_barjas: number;
	created_user: number;
	created_at: string;
	updated_user: number;
	updated_at?: string | null;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	id_sub_giat: number;
	nama_bl?: string | null;
	nama_sub_bl?: string | null;
	nama_daerah: string;
	nama_unit: string;
	nama_jenis_barjas: string;
	nama_metode_barjas: string;
	nama_skpd: string;
	nama_sub_skpd: string;
	nama_program: string;
	nama_giat: string;
	nama_sub_giat: string;
	id_dana?: number | null;
	kode_daerah?: string | null;
	kode_unit?: string | null;
	kode_skpd?: string | null;
	kode_sub_skpd?: string | null;
	kode_urusan?: string | null;
	kode_bidang_urusan?: string | null;
	kode_program?: string | null;
	kode_giat?: string | null;
	kode_sub_giat?: string | null;
	nama_bidang_urusan?: string | null;
	id_jadwal?: number | null;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/subs_sub_bl/list_by_id
export type ListSubsRinciBlSubGiatByIdListSipdPayload = {
	tahun: number;
	id_daerah: number;
	__id_subs_sub_bl_list: number[];
	is_anggaran?: 1 | 0;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/subs_sub_bl/list_by_id
export type ListSubsRinciBlSubGiatByIdListSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	data: SubsRinciBlSubGiatSipd[];
};
