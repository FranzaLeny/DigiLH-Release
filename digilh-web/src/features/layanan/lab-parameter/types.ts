export type KelompokParameter =
	| 'AIR-FISIKA'
	| 'AIR-KIMIA'
	| 'AIR-MIKROBIOLOGI'
	| 'UDARA-AMBIEN'
	| 'UDARA-KEBISINGAN'
	| 'TANAH-FISIKA';

export type JenisRumusBakuMutu = 'linear' | 'range' | 'do' | 'none';

export type LabBakuMutuRow = {
	id: string;
	parameterId: string;
	nomorRegulasi: string | null;
	bakuMutu: string | null;
	jenisRumus: JenisRumusBakuMutu;
	keterangan: string | null;
	status: number;
	createdAt?: string;
	updatedAt?: string;
	createdBy?: string | null;
	updatedBy?: string | null;
};

export type LabBakuMutuListItem = LabBakuMutuRow;
export type LabBakuMutuDetail = LabBakuMutuRow;

export type LabBakuMutuCreateInput = {
	nomorRegulasi?: string | null;
	bakuMutu?: string | null;
	jenisRumus: JenisRumusBakuMutu;
	keterangan?: string | null;
};

export type LabBakuMutuUpdateInput = Partial<LabBakuMutuCreateInput> & { status?: number };

export type LabMetodeParameterItem = {
	id: string;
	parameterId: string;
	namaMetode: string;
	biaya: string;
	dasarHukumBiaya: string | null;
	instruksiKerjaDokumenId: string | null;
	keterangan: string | null;
	status: number;
	createdAt?: string;
	updatedAt?: string;
	createdBy?: string | null;
	updatedBy?: string | null;
};

export type LabParameterRow = {
	id: string;
	namaParameter: string;
	kelompok: string;
	satuan: string;
	urutan: number;
	status: number;
	metode?: LabMetodeParameterItem[];
	bakuMutu?: LabBakuMutuRow[];
	createdAt?: string;
	updatedAt?: string;
	createdBy?: string | null;
	updatedBy?: string | null;
};

export type LabParameterListItem = LabParameterRow;

export type LabParameterDetail = LabParameterRow;

export type LabParameterCreateInput = {
	namaParameter: string;
	kelompok: string;
	satuan: string;
	urutan?: number;
	metode?: LabMetodeParameterCreateInput;
	bakuMutu?: LabBakuMutuCreateInput;
};

export type LabParameterUpdateInput = Partial<LabParameterCreateInput> & { status?: number };

export type LabMetodeParameterCreateInput = {
	namaMetode: string;
	biaya: string;
	dasarHukumBiaya?: string | null;
	instruksiKerjaDokumenId?: string | null;
	keterangan?: string | null;
};

export type LabMetodeParameterUpdateInput = Partial<LabMetodeParameterCreateInput> & {
	status?: number;
};

export type GetLabParameterParams = {
	page?: number;
	limit?: number;
	search?: string;
	kelompok?: string;
	status?: number;
	sort?: string | string[];
};

// Alias for backward compatibility
export type KategoriParameter = KelompokParameter;
