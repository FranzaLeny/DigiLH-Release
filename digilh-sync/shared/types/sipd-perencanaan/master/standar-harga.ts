// POST https://sipd-ri.kemendagri.go.id/api/master/d_komponen/listAll
export type ListStandarHargaSipdPayload = {
	tahun: number;
	id_daerah: number;
	length?: number;
	start?: number;
	kelompok: 1 | 2 | 3 | 4;
	tipe: 'SSH' | 'HSPK' | 'ASB' | 'SBU';
};

// POST https://sipd-ri.kemendagri.go.id/api/master/d_komponen/listRekening
export type ListStandarHargaSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	data: ListStandarHargaSipdResponseData;
};

type ListStandarHargaSipdResponseData = {
	recordsTotal: number;
	recordsFiltered: number;
	data: ItemKomponenSipd[];
};

type ItemKomponenSipd = {
	id_standar_harga: number;
	id_kel_standar_harga: number;
	kode_kel_standar_harga: string;
	nama_kel_standar_harga: string;
	tipe_standar_harga: string;
	id_unik: string;
	tahun: number;
	id_daerah: number;
	kode_standar_harga: string;
	nama_standar_harga: string;
	satuan: string;
	spek: string;
	harga: number;
	is_pdn: number;
	nilai_tkdn: number;
	is_locked: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/master/d_komponen/listRekening
export type ListAkunStandarHargaSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_standar_harga: number;
	kode_standar_harga: string;
	kelompok: 1 | 2 | 3 | 4 | number;
};

// POST https://sipd-ri.kemendagri.go.id/api/master/d_komponen/listRekening
export type ListAkunStandarHargaSipdResponse = {
	status: boolean;
	status_code: number;
	data: ItemAkunKomponenSipd[];
};

type ItemAkunKomponenSipd = {
	id_daerah: number;
	id_standar_harga: number;
	id_akun: number;
	kode_akun: string;
	nama_akun: string;
};

// POST https://sipd-ri.kemendagri.go.id/api/master/d_komponen/list_komponen_for_akun
export type ListStandarHargaByTipeAkunSipdPayload = {
	tahun: number;
	id_daerah: number;
	tipe: 'SSH' | 'HSPK' | 'ASB' | 'SBU';
	id_akun: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/master/d_komponen/list_komponen_for_akun
export type ListStandarHargaByTipeAkunSipdResponse = {
	status: boolean;
	status_code: number;
	data: ItemStandarHargaByTipeAkunSipd[];
};

type ItemStandarHargaByTipeAkunSipd = {
	id_standar_harga: number;
	id_kel_standar_harga: number;
	kode_kel_standar_harga: string;
	nama_kel_standar_harga: string;
	tipe_standar_harga: string;
	id_unik: string;
	tahun: number;
	id_daerah: number;
	kode_standar_harga: string;
	nama_standar_harga: string;
	satuan: string;
	spek: string;
	harga: number;
	is_pdn: number;
	nilai_tkdn: number;
	is_locked: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/master/d_komponen/find_komponen_for_akun
export type ListStandarHargaByAkunSipdPayload = {
	tahun: number;
	id_daerah: number;
	'search[value]'?: string;
	length?: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/master/d_komponen/find_komponen_for_akun
export type ListStandarHargaByAkunSipdResponse = {
	status: boolean;
	status_code: number;
	data: ItemStandarHargaByAkunSipd[];
};

type ItemStandarHargaByAkunSipd = {
	id_standar_harga: number;
	id_unik: string;
	tahun: number;
	id_daerah: number;
	id_kel_standar_harga: number;
	kelompok: number;
	kode_standar_harga: string;
	nama_standar_harga: string;
	satuan: string;
	id_satuan: number;
	merk?: string;
	spek: string;
	harga: number;
	harga_2: number;
	harga_3: number;
	ket_teks?: string;
	id_usulan: number;
	jenis?: string;
	vol_peserta: number;
	vol_hari: number;
	is_locked: number;
	is_deleted: number;
	created_user: number;
	created_at: string;
	created_ip?: string;
	updated_user?: number;
	updated_at?: string;
	updated_ip?: string;
};

// POST https://sipd-ri.kemendagri.go.id/api/master/d_komponen/export_excel
export type StandarHargaExportExcelSipdPayload = {
	tahun: number;
	id_daerah: number;
	kelompok: 1 | 2 | 3 | 4;
	tipe: 'SSH' | 'HSPK' | 'ASB' | 'SBU';
};

// POST https://sipd-ri.kemendagri.go.id/api/master/d_komponen/export_excel
export type StandarHargaExportExcelSipdResponse = {
	status: boolean;
	status_code: number;
	data: ItemStandarHargaExportExcel[];
};

type ItemStandarHargaExportExcel = {
	id_standar_harga: number;
	kode_kel_standar_harga: string;
	nama_kel_standar_harga: string;
	kode_standar_harga: string;
	nama_standar_harga: string;
	spek: string;
	satuan: string;
	harga: number;
	id_akun: string | null;
	kode_akun: string;
};
