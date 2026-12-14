export type SkpdListSipdPayload = {
	tahun: number;
	id_daerah: number;
	length?: number;
	start?: number;
	deleted_data?: boolean;
};
export type SkpdListAllSipdPayload = { tahun: number; id_daerah: number };
export type SkpdListAllSipdResponse = {
	status_code: number;
	status: boolean;
	data: ItemSkpdSipd[];
};
export type SkpdListSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	data: SkpdListSipdResponseData;
};

type SkpdListSipdResponseData = {
	recordsTotal: number;
	recordsFiltered: number;
	data: ItemSkpdSipd[];
};

type ItemSkpdSipd = {
	created_at: string;
	created_ip?: string;
	created_user: number;
	id_daerah: number;
	id_kecamatan?: number;
	id_skpd: number;
	id_strategi: number;
	id_unik: string;
	id_unit: number;
	is_dpa_khusus: number;
	is_locked: number;
	is_pendapatan: number;
	is_ppkd: number;
	is_skpd: number;
	kode_skpd_lama?: string;
	kode_skpd: string;
	kode_unit: string;
	komisi?: string;
	nama_bendahara: string;
	nama_kepala: string;
	nama_skpd: string;
	nip_bendahara: string;
	nip_kepala: string;
	pangkat_kepala: string;
	set_input: number;
	status_kepala: string;
	tahun: number;
	updated_at: string;
	updated_ip?: string;
	updated_user: number;
};

//GET https://sipd-ri.kemendagri.go.id/api/master/skpd/view/1871/2024/424
export type SkpdViewSipdPayload = { id_skpd: number; tahun: number; id_daerah: number };

export type SkpdViewSipdResponse = {
	status: boolean;
	status_code: number;
	data: ItemSkpdViewSipd[];
};

type ItemSkpdViewSipd = {
	created_at: string;
	created_ip?: string;
	created_user: number;
	id_bidang_urusan_1: number;
	id_bidang_urusan_2: number;
	id_bidang_urusan_3: number;
	id_daerah: number;
	id_kecamatan?: string;
	id_skpd: number;
	id_strategi: number;
	id_unik: string;
	id_unit: number;
	is_dpa_khusus: number;
	is_locked: number;
	is_pendapatan: number;
	is_ppkd: number;
	is_skpd: number;
	kode_opd: string;
	kode_skpd_lama?: string;
	kode_skpd: string;
	kode_unit: string;
	komisi?: string;
	nama_bendahara: string;
	nama_kepala: string;
	nama_skpd: string;
	nip_bendahara: string;
	nip_kepala: string;
	pangkat_kepala: string;
	set_input: number;
	status_kepala: string;
	tahun: number;
	updated_at: string;
	updated_ip?: string;
	updated_user: number;
};
