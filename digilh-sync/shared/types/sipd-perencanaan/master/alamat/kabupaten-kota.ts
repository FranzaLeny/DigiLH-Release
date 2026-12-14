export type ListKabKotaByProvSipdPayload = { tahun: number; id_daerah: number };

export type ListKabKotaByProvSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	data: ItemKabKotaSipd[];
};

type ItemKabKotaSipd = {
	id_daerah: number;
	kode_ddn: string;
	kode_ddn_2: string;
	nama_daerah: string;
	logo: string;
};
