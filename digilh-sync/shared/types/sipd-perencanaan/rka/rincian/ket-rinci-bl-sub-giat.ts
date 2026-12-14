// POST https://sipd-ri.kemendagri.go.id/api/renja/ket_sub_bl/load_data
export type ListKetRinciBlSubGiatBySblSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_unit: number;
	id_sub_giat: number;
	kondisi_rincian: boolean;
	length: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/ket_sub_bl/load_data
export type ListKetRinciBlSubGiatBySblSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	data: KetRinciBlSubGiatSipd[];
};

type KetRinciBlSubGiatSipd = {
	id_ket_sub_bl: number;
	id_bl: number;
	id_sub_bl: number;
	id_unik: string;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	ket_bl_teks: string;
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

// POST https://sipd-ri.kemendagri.go.id/api/renja/ket_sub_bl/list
export type ListKetRinciBlSubGiatByDaerahSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_unit: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/ket_sub_bl/list
export type ListKetRinciBlSubGiatByTahunDaerahSipdResponse = {
	status_code: number;
	status: boolean;
	data: KetRinciBlSubGiatByTahunDaerahSipd[];
};

type KetRinciBlSubGiatByTahunDaerahSipd = {
	id_ket_sub_bl: number;
	id_sub_bl: number;
	id_unik: string;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	ket_bl_teks: string;
	created_at: string;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	id_sub_giat: number;
	nama_daerah: string;
	nama_unit: string;
	nama_skpd: string;
	nama_sub_skpd: string;
	nama_program: string;
	nama_giat: string;
	nama_sub_giat: string;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/ket_sub_bl/list_by_id
export type ListKetRinciBlSubGiatByIdListSipdPayload = {
	tahun: number;
	id_daerah: number;
	__id_ket_sub_bl_list: number[];
	is_anggaran?: 1 | 0;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/ket_sub_bl/list_by_id
export type ListKetRinciBlSubGiatByIdListSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	data: KetRinciBlSubGiatSipd[];
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/ket_sub_bl/add
export type AddKetRinciBlSubGiatSipdPayload = {
	ket_bl_teks: string;
	id_bl: number;
	id_sub_bl: number;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	id_sub_giat: number;
	nama_daerah: string;
	nama_unit: string;
	nama_skpd: string;
	nama_sub_skpd: string;
	nama_program: string;
	nama_giat: string;
	nama_sub_giat: string;
	id_daerah_log: number;
	id_user_log: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/ket_sub_bl/add
export type AddKetRinciBlSubGiatSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
};
