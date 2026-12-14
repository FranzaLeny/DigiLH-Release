// POST https://sipd-ri.kemendagri.go.id/api/master/label_giat/list
export type ListLabelBlGiatDaerahSipdPayload = {
	tahun: number;
	id_daerah: number;
	length: number;
	start: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/master/label_giat/list
export type ListLabelBlGiatDaerahSipdResponse = {
	status: boolean;
	status_code: number;
	data: unknown[];
};
