export type ListProvinsiSipdPayload = { tipe?: string };

export type ListProvinsiSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	data: ItemProvinsiSipd[];
};

type ItemProvinsiSipd = { id_daerah: number; nama_daerah: string; kode_ddn: string };
