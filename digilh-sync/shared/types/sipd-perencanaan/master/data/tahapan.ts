export type ListTahapanSipdPayload = {
	id_daerah: number;
	tahun: number;
	length?: number;
	start?: number;
};

export type ListTahapanSipdResponse = {
	status: boolean;
	status_code: number;
	data: ListTahapanSipdResponseData;
};

type ListTahapanSipdResponseData = {
	recordsTotal: number;
	recordsFiltered: number;
	data: ItemTahapanSipd[];
};

type ItemTahapanSipd = {
	id_tahap: number;
	nama_tahap: string;
	status_tahap: string;
	tipe_tahap: string;
	urut_apbd: number;
	is_locked: number;
	set_nomor: number;
	status_aktif: boolean;
	set_perda: number;
	set_perkada: number;
};
