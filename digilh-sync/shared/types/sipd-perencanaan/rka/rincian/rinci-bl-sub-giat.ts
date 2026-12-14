// POST https://sipd-ri.kemendagri.go.id/api/renja/rinci_sub_bl/list
export type ListByDaerahTahunPayload = { tahun: number; id_daerah: number };
// POST https://sipd-ri.kemendagri.go.id/api/renja/rinci_sub_bl/list
export type ListRinciBlSubGiatByTahunDaerahSipdResponse = {
	status: boolean;
	status_kode: number;
	data: RinciBlSubGiatByTahunDaerahSipd[];
};

export type RinciBlSubGiatByTahunDaerahSipd = {
	created_at: string;
	created_user: number;
	harga_satuan: number;
	id_akun: number;
	id_daerah: number;
	id_dana: number;
	id_giat: number;
	id_ket_sub_bl: number;
	id_program: number;
	id_rinci_sub_bl: number;
	id_skpd: number;
	id_standar_harga: number;
	id_sub_bl: number;
	id_sub_giat: number;
	id_sub_skpd: number;
	id_subs_sub_bl: number;
	id_unik: string;
	id_unit: number;
	is_lokus_akun: number;
	jenis_bl: string;
	kode_akun: string;
	kode_standar_harga: string;
	koefisien: string;
	lokus_akun_teks: string;
	nama_akun: string;
	nama_daerah: string;
	nama_giat: string;
	nama_program: string;
	nama_skpd: string;
	nama_standar_harga?: string | null;
	nama_sub_giat: string;
	nama_sub_skpd: string;
	nama_unit: string;
	sat_1: string;
	sat_2: string;
	sat_3: string;
	sat_4: string;
	tahun: number;
	total_harga: number;
	updated_at: string;
	updated_user: number;
	vol_1: number;
	vol_2: number;
	vol_3: number;
	vol_4: number;
	volume: number;
	pajak: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/rinci_sub_bl/list_by_skpd
export type ListRinciBlSubGiatBySkpdSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_skpd: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/rinci_sub_bl/list_by_skpd
export type ListRinciBlSubGiatBySkpdSipdResponse = {
	status: boolean;
	status_kode: number;
	data: RinciBlSubGiatSipd[];
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/rinci_sub_bl/view
export type RinciBlSubGiatSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_sub_bl: number;
	id_rinci_sub_bl: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/rinci_sub_bl/view
export type RinciBlSubGiatSipdResponse = {
	status: boolean;
	status_code: number;
	data: RinciBlSubGiatSipd[];
};

type RinciBlSubGiatSipd = {
	id_rinci_sub_bl: number;
	id_unik: string;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	id_bl: number;
	id_sub_bl: number;
	id_subs_sub_bl: number;
	id_ket_sub_bl: number;
	id_akun: number;
	id_standar_harga: number;
	id_standar_nfs: number;
	pajak: number;
	volume: number;
	harga_satuan: number;
	koefisien: string;
	total_harga: number;
	vol_1: number;
	sat_1: string;
	vol_2: number;
	sat_2: string;
	vol_3: number;
	sat_3: string;
	vol_4: number;
	sat_4: string;
	created_user: number;
	created_at: string;
	updated_user: number;
	updated_at: string;
	id_jadwal_murni: number;
	is_lokus_akun: number;
	lokus_akun_teks?: string | null;
	jenis_bl: string;
	id_blt: number;
	id_usulan: number;
	id_jenis_usul: number;
	id_skpd: number;
	id_sub_skpd: number;
	id_program: number;
	id_giat: number;
	id_sub_giat: number;
	rkpd_murni: number;
	rkpd_pak: number;
	set_sisa_kontrak: number;
	nama_daerah: string;
	nama_unit: string;
	nama_bl?: string | null;
	nama_sub_bl?: string | null;
	nama_subs_sub_bl?: string | null;
	nama_ket_sub_bl?: string | null;
	nama_akun: string;
	nama_standar_harga: string;
	nama_standar_nfs: string;
	nama_jadwal_murni: string;
	nama_blt: string;
	nama_usulan: string;
	nama_jenis_usul: string;
	nama_skpd: string;
	nama_sub_skpd: string;
	nama_program: string;
	nama_giat: string;
	nama_sub_giat: string;
	kode_daerah?: string | null;
	kode_unit?: string | null;
	kode_akun: string;
	kode_standar_harga: string;
	kode_skpd?: string | null;
	kode_sub_skpd?: string | null;
	kode_program?: string | null;
	kode_giat?: string | null;
	kode_sub_giat?: string | null;
	kua_murni?: string | null;
	kua_pak?: string | null;
	id_dana: number;
	id_jadwal?: number | null;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/rinci_sub_bl/list_by_sub_bl
export type ListRinciBlSubGiatBySubBlSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_sub_bl: number;
	is_anggaran?: number;
	id_unit: number;
	id_jadwal?: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/rinci_sub_bl/list_by_sub_bl
export type ListRinciBlSubGiatBySubBlSipdResponse = {
	status: boolean;
	status_code: number;
	data: RinciBlSubGiatBySubBlSipd[];
};

export type RinciBlSubGiatBySubBlSipd = {
	id_rinci_sub_bl: number;
	id_subs_sub_bl: number;
	id_ket_sub_bl: number;
	id_sub_bl: number;
	tahun: number;
	id_daerah: number;
	id_standar_harga: number;
	kode_standar_harga: string;
	koefisien: string;
	harga_satuan: number;
	total_harga: number;
	id_akun: number;
	kode_akun: string;
	nama_akun: string;
	nama_standar_harga: string;
	spek: string;
	ssh_locked: string;
	total_harga_murni: number;
	koefisien_murni: string;
	harga_satuan_murni: number;
	penerima_bantuan: string;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/rinci_sub_bl/delete
export type DeleteRinciBlSubGiatSipdPayload = {
	id_rinci_sub_bl: number;
	id_daerah: number;
	tahun: number;
	id_daerah_log: number;
	id_user_log: number;
	aktivitas?: 'delete';
	kunci_bl_rinci?: 3;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/rinci_sub_bl/delete
export type DeleteRinciBlSubGiatSipdResponse = {
	status: boolean;
	status_code: number;
	message: string;
};
