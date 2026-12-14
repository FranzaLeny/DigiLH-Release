export type TapdListItem = {
	id: string;
	nama: string;
	status: number;
	isDefault: number;
	tahun: number | null;
	totalAnggota: number;
};

export type TapdAnggota = {
	id: string;
	tapdId: string;
	nip: string;
	nama: string;
	jabatan: string;
};

export type TapdDetail = {
	id: string;
	nama: string;
	status: number;
	isDefault: number;
	tahun: number | null;
	updatedAt: string;
	updatedBy: string;
	createdAt: string;
	createdBy: string;
	anggota: TapdAnggota[];
	rkaSkpd?: {
		id: string;
		tahun: number;
		daerahId: string;
		skpdId: string;
		unitId: string;
		tapdId: string | null;
		batasanPagu: number;
		paguMurni: number;
		pagu: number;
		jadwalId: string;
		jadwalMurniId: string | null;
		skpd: { id: string; kode: string; nama: string };
		jadwal: { id: string; namaSubTahap: string };
	}[];
};

export type TapdCreateInput = {
	nama: string;
	tahun?: number | null;
	anggota: { nip: string; nama: string; jabatan: string }[];
};

export type TapdUpdateInput = {
	nama?: string;
	tahun?: number | null;
	status?: number;
	anggota?: { nip: string; nama: string; jabatan: string }[];
};

export type TapdAssignInput = {
	tapdId: string;
	jadwalIds?: string | string[];
	skpdIds?: string | string[];
	rkaSkpdIds?: string | string[];
};

export type GetTapdParams = {
	page?: number;
	limit?: number;
	tahun?: number;
	search?: string;
	status?: number;
};

export type GetTapdAnggotaParams = {
	page?: number;
	limit?: number;
	tapdId?: string;
	search?: string;
};
