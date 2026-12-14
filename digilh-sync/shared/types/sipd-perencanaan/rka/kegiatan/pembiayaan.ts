// POST https://sipd-ri.kemendagri.go.id/api/renja/pembiayaan/listByIdUnit
export type ListPembiayaanByUnitSipdPayload = {
	id_daerah: number;
	tahun: number;
	tipe_pembiayaan: 'pengeluaran' | 'penerimaan';
	model?: 'skpd';
	id_unit: number;
};

export type ListPembiayaanByUnitSipdResponse = {
	status: boolean;
	status_code: number;
	data: {
		id_pembiayaan: number;
		tahun: number;
		id_daerah: number;
		id_unit: number;
		id_akun: number;
		uraian: string;
		keterangan: string;
		total: number;
		murni: number;
		rekening: string;
	}[];
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/pembiayaan/list_unit
export type ListUnitPembiayaanSipdPayload = {
	id_daerah: number;
	tahun: number;
	tipe_pembiayaan: 'pengeluaran' | 'penerimaan';
	model?: 'skpd';
	id_unit: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/pembiayaan/list
export type ListUnitPembiayaanSipdResponse = {
	status: boolean;
	status_code: number;
	data: PembiayaanUnit[];
};

export type PembiayaanUnit = {
	id_daerah: number;
	id_unit: number;
	id_skpd: number;
	kode_skpd: string;
	nama_skpd: string;
	nilai: number;
	murni: number;
	skpd: string;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/pembiayaan/view
export type PembiayaanSipdPayload = { id_daerah: number; tahun: number; id_pembiayaan: number };

// POST https://sipd-ri.kemendagri.go.id/api/renja/pembiayaan/view
export type PembiayaanSipdResponse = {
	status: boolean;
	status_code: number;
	data: PembiayaanSipd[];
};

type PembiayaanSipd = {
	id_pembiayaan: number;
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
	satuan: string;
	skpd_koordinator: number;
	urusan_koordinator: number;
	program_koordinator: number;
	created_user: number;
	created_at: string;
	updated_user: number;
	updated_at: string;
	id_jadwal_murni: number;
	rkpd_murni: number;
	rkpd_pak: number;
	nama_daerah: string;
	nama_unit: string;
	nama_akun: string;
	nama_jadwal_murni: null;
	kode_daerah: string;
	kode_unit: string;
	kode_akun: string;
	kua_murni: null;
	kua_pak: null;
	id_jadwal: number;
};
