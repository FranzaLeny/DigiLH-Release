export type ListKelurahanByKecamatanSipdPayload = {
	id_camat: number;
	tahun: number;
	length?: number;
};

export type ListKelurahanByKecamatanSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	data: ItemKelurahanByKecamatan[];
};

type ItemKelurahanByKecamatan = {
	id_lurah: number;
	tahun: number;
	id_prop: number;
	id_kab_kota: number;
	id_camat: number;
	kode_lurah: string;
	lurah_teks: string;
	kode_ddn: string;
	kode_ddn_2: string;
	is_desa: number;
	is_locked: number;
};

export type ListLokasiByProvinsiSipdPayload = { tahun: number; id_daerah: number };

export type LokasiByProvinsiSipd = {
	id_prop: number;
	kode_prop: string;
	nama_prop: string;
	id_kab_kota: number;
	kode_kab_kota: string;
	nama_kab_kota: string;
	id_camat: number;
	kode_camat: string;
	nama_camat: string;
	id_lurah: number;
	kode_lurah: string;
	nama_lurah: string;
	ket: string;
};

export type ListLokasiByProvinsiSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	data: LokasiByProvinsiSipd[];
};
