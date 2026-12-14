export type ListKecamatanByKabKotaSipdPayload = {
	id_kab_kota: number;
	tahun: number;
	length?: number;
};

export type ListKecamatanByKabKotaSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	data: ItemKecamatanByKabKotaSipd[];
};

type ItemKecamatanByKabKotaSipd = {
	id_camat: number;
	tahun: number;
	id_prop: number;
	id_kab_kota: number;
	kode_camat: string;
	camat_teks: string;
	kode_ddn: string;
	kode_ddn_2: string;
	is_locked: number;
};
