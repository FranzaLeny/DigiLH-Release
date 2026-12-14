export type ListSatuanSipdPayload = { length?: number };

export type ListSatuanSipdResponse = {
	status_code: number;
	status: boolean;
	message: string;
	data: ListSatuanSipdResponseData;
};

type ListSatuanSipdResponseData = {
	recordsTotal: number;
	recordsFiltered: number;
	data: ItemSatuanSipd[];
};

type ItemSatuanSipd = { id_satuan: number; nama_satuan: string; is_locked: number };
