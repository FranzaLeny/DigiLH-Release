export type RkaSkpdListItem = {
	id: string;
	tahun: number;
	skpdId: string;
	kodeSkpd: string;
	namaSkpd: string;
	pagu: number;
	paguMurni: number;
	batasanPagu: number;
	jumlahSubGiat: number;
	subGiatTerbuka: number;
	subGiatRinciTerbuka: number;
	jadwalId: string;
	tapdId: string | null;
};

export type RkaSkpdDetail = {
	id: string;
	tahun: number;
	skpdId: string;
	pagu: number;
	paguMurni: number;
	kodeSkpd: string;
	namaSkpd: string;
	batasanPagu: number;
	jumlahSubGiat: number;
	subGiatTerbuka: number;
	subGiatRinciTerbuka: number;
	paguSubGiat: number;
	paguRincian: number;
	paguRincianMurni: number;
	jadwalId: string;
	tapdId: string | null;
};

export type RkaSkpdUpdateInput = { tapdId?: string | null; batasanPagu?: number };

export type GetRkaSkpdParams = {
	page?: number;
	limit?: number;
	tahun?: number;
	search?: string;
	jadwalId?: string;
};
