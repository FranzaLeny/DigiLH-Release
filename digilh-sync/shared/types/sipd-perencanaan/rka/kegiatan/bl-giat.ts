// POST https://sipd-ri.kemendagri.go.id/api/renja/bl/list
export type ListByDaerahTahunPayload = { tahun: number; id_daerah: number; is_anggaran: number };

// POST https://sipd-ri.kemendagri.go.id/api/renja/bl/load_data
export type BlGiatSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_program: number;
	id_giat: number;
	id_unit: number;
	id_skpd: number;
	id_sub_skpd: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/bl/load_data
export type BlGiatSipdResponse = { status: boolean; status_code: number; data: BlGiatSipd };

// POST https://sipd-ri.kemendagri.go.id/api/renja/bl/list
export type BlGiatByTahunDaerahSipdResponse = {
	status: boolean;
	status_code: number;
	data: BlGiatSipd[];
};

type BlGiatSipd = {
	id_bl: number;
	id_unik: string;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	id_skpd: number;
	id_sub_skpd: number;
	id_urusan: number;
	id_bidang_urusan: number;
	id_program: number;
	id_giat: number;
	sasaran: string;
};
