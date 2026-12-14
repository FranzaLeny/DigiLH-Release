// POST https://sipd-ri.kemendagri.go.id/api/renja/pendapatan/listByIdUnit
export type ListPendapatanByUnitSipdPayload = { id_daerah: number; tahun: number; id_unit: number };

// POST https://sipd-ri.kemendagri.go.id/api/renja/pendapatan/listByIdUnit
export type ListPendapatanByUnitSipdResponse = {
	status: boolean;
	status_code: number;
	data: ListPendapatanByUnitSipd[];
};

export type ListPendapatanByUnitSipd = {
	id_pendapatan: number;
	id_unik: string;
	tahun: number;
	id_daerah: number;
	id_unit: number;
	id_akun: number;
	uraian: string;
	keterangan: string;
	total: number;
	koefisien: string;
	volume: number;
	kode_akun: string;
	nama_akun: string;
	is_locked: number;
	murni: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/pendapatan/list
export type ListPendapatanSkpdSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_unit: number;
	model?: 'skpd';
	'search[value]'?: string;
	length?: number;
	start?: number;
	'order[0][column]'?: number;
	'order[0][dir]'?: string;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/pendapatan/list
export type ListPendapatanSkpdSipdResponse = {
	status: boolean;
	status_code: number;
	data: DataPendapatanSkpdSipd;
};

type DataPendapatanSkpdSipd = {
	recordsTotal: number;
	recordsFiltered: number;
	data: PendapatanSkpdSipd[];
};

type PendapatanSkpdSipd = {
	id_skpd: number;
	kode_skpd: string;
	nama_skpd: string;
	id_unit: number;
	pendapatan: number;
	murni: number;
	skpd: string;
};
