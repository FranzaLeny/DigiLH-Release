// POST https://sipd-ri.kemendagri.go.id/api/renja/setup_unit/list
export type ListSetupUnitSipdPayload = { id_daerah: number; tahun: number };

// POST https://sipd-ri.kemendagri.go.id/api/renja/setup_unit/list
export type ListSetupUnitSipdResponse = {
	status: boolean;
	status_code: number;
	data: SetupUnitSipd[];
};

type SetupUnitSipd = {
	id_setup_unit: number;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	pagu_indikatif: number;
	set_pagu_user: number;
	set_pagu_at?: string;
	kunci_tambah_giat: number;
	kuota_giat: number;
	tambah_giat_user: number;
	tambah_giat_at: string;
	kuota_staf: number;
	kuota_staf_user: number;
	kuota_staf_at?: string | null;
	kunci_skpd: number;
	kunci_skpd_user: number;
	kunci_skpd_at: string;
	kunci_input_penda: number;
	kunci_penda_user: number;
	kunci_penda_at?: string | null;
	kunci_input_biaya: number;
	kunci_biaya_user: number;
	kunci_biaya_at: string;
	id_jadwal?: number | null;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/sub_bl/list_skpd
export type ListBelanjaSkpdSipdPayload = {
	id_daerah: number;
	tahun: number;
	id_user: number;
	id_unit?: number;
	id_level: number;
	search?: string;
	limit?: number;
	offset?: number;
	is_anggaran?: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/sub_bl/list_skpd
export type ListBelanjaSkpdSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	totalData: TotalData;
	data: BelanjaSkpdSipd[];
	recordsTotal: number;
	recordsFiltered: number;
};

type BelanjaSkpdSipd = {
	tahun: number;
	id_daerah: number;
	id_skpd: number;
	id_unit: number;
	kode_skpd: string;
	nama_skpd: string;
	total_giat: number;
	belanja_terbuka: number;
	set_pagu_skpd: number;
	set_pagu_giat: number;
	pagu_murni: number;
	rinci_giat: number;
	rincian_terbuka: number;
};

type TotalData = {
	pagu: number;
	pagu_indikatif: number;
	rinci: number;
	batasan: number;
	total_realiasi: number;
	persentase: string;
};
