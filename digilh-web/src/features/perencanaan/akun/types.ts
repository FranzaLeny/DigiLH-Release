export type AkunPerencanaanRow = {
	id: string;
	createdAt: string;
	updatedAt: string;
	deskripsi: string | null;
	createdBy: string;
	updatedBy: string;
	sipdDaerahId: number | null;
	sipdId: number | null;
	parentId: string | null;
	kodeAkun: string;
	namaAkun: string;
	sipdJnsDanaId: number | null;
	level: number;
	isBagiHasil: number;
	isBankeuKhusus: number;
	isBankeuUmum: number;
	isBarjas: number;
	isBl: number;
	isBos: number;
	isBtt: number;
	isBunga: number;
	isGajiAsn: number;
	isHibahBrg: number;
	isHibahUang: number;
	isLocked: number;
	isModalTanah: number;
	isPembiayaan: number;
	isPendapatan: number;
	isSosialBrg: number;
	isSosialUang: number;
	isSubsidi: number;
	isTkdn: number;
	setInput: number;
	setKabKota: number;
	setLokus: string | null;
	setProv: number;
	setPerjadin: number;
	syncAt: number | null;
};

export type AkunPerencanaanCreateInput = CreateInput<
	AkunPerencanaanRow,
	'kodeAkun' | 'namaAkun' | 'level'
> & { tahun?: number[] };

export type AkunPerencanaanUpdateInput = Partial<AkunPerencanaanCreateInput>;

export type AkunPerencanaanListItem = Pick<
	AkunPerencanaanRow,
	'id' | 'sipdId' | 'kodeAkun' | 'namaAkun' | 'level' | 'setInput' | 'parentId' | 'deskripsi'
>;

export type AkunPerencanaan = AkunPerencanaanRow & {
	akun: { id: string; kodeAkun: string; namaAkun: string } | null;
	items?: { id: string; kodeAkun: string; namaAkun: string; level: number }[];
	tahun?: { tahun: number; akunId: string }[];
};

export type GetAkunPerencanaanParams = {
	page?: number;
	limit?: number;
	search?: string;
	tahun: number;
	level?: number;
	parentId?: string;
	isBl?: number;
	isPembiayaan?: number;
	isPendapatan?: number;
	isGajiAsn?: number;
	isBarjas?: number;
	isBunga?: number;
	isSubsidi?: number;
	isHibahBrg?: number;
	isHibahUang?: number;
	isSosialBrg?: number;
	isSosialUang?: number;
	isBagiHasil?: number;
	isBankeuUmum?: number;
	isBankeuKhusus?: number;
	isBtt?: number;
	isBos?: number;
	isModalTanah?: number;
	setLokus?: string;
	setInput?: number;
	setKabKota?: number;
	setProv?: number;
	setPerjadin?: number;
	isLocked?: number;
	sort?: string | string[];
	maxLevel?: number;
	minLevel?: number;
};

export type GetOneAkunPerencanaanParams = { tahun: number };
