import type { GetAkunPerencanaanParams } from '../akun/types';

export type JenisBl =
	| 'BTL-GAJI'
	| 'BARJAS-MODAL'
	| 'BUNGA'
	| 'SUBSIDI'
	| 'HIBAH-BRG'
	| 'HIBAH'
	| 'BANSOS-BRG'
	| 'BANSOS'
	| 'BAGI-HASIL'
	| 'BANKEU'
	| 'BANKEU-KHUSUS'
	| 'BTT'
	| 'BOS'
	| 'BLUD'
	| 'TANAH';

export type ObjekBelanjaConfig = {
	value: JenisBl;
	label: string;
	akunFilter: Partial<GetAkunPerencanaanParams>;
	requiresStandarHarga: boolean;
	hasPajak: boolean;
	hasLokus: boolean;
	lokusLabel?: string;
};

export type RkaSubGiatRinciKelRow = {
	id: string;
	rkaSubGiatAktifId: string;
	nama: string;
	isPaket: number;
	namaJenisBarjas: string | null;
	namaMetodeBarjas: string | null;
	sipdId: number | null;
	createdAt: string;
	updatedAt: string;
};

export type RkaSubGiatRinciKelCreateInput = {
	rkaSubGiatId: string;
	nama: string;
	isPaket: number;
	namaJenisBarjas?: string | null;
	namaMetodeBarjas?: string | null;
};

export type RkaSubGiatRinciKelUpdateInput = {
	nama?: string;
	isPaket?: number;
	namaJenisBarjas?: string | null;
	namaMetodeBarjas?: string | null;
};

export type RkaSubGiatRinciKetRow = {
	id: string;
	rkaSubGiatAktifId: string;
	nama: string;
	sipdId: number | null;
	createdAt: string;
	updatedAt: string;
};

export type RkaSubGiatRinciKetCreateInput = { rkaSubGiatId: string; nama: string };

export type RkaSubGiatRinciKetUpdateInput = { nama: string };

export type RkaSubGiatRinciRow = {
	id: string;
	rkaSubGiatId: string;
	rkaSubGiatDanaId: string;
	keteranganId: string;
	kelompokId: string;
	sipdId: number | null;
	sipdUnikId: string | null;
	sipdAkunId: number | null;
	sipdDanaId: number | null;
	sipdStandarHargaId: number | null;
	sipdBltId: number | null;
	sipdJenisUsulId: number | null;
	sipdStandarNfsId: number | null;
	sipdUsulanId: number | null;
	akunId: string;
	jenisBl: string;
	kodeAkun: string;
	isLokusAkun: number | null;
	lokusAkunTeks: string | null;
	kuaMurni: string | null;
	kuaPak: string | null;
	standarHargaId: string | null;
	kodeStandarHarga: string | null;
	namaStandarHarga: string | null;
	namaStandarNfs: string | null;
	namaJenisUsul: string | null;
	namaUsulan: string | null;
	koefisien: string | null;
	koefisienMurni: string | null;
	spek: string | null;
	sat1: string | null;
	sat2: string | null;
	sat3: string | null;
	sat4: string | null;
	vol1: number;
	vol2: number | null;
	vol3: number | null;
	vol4: number | null;
	volume: number;
	volumeMurni: number | null;
	hargaSatuan: number;
	hargaSatuanMurni: number;
	pajak: number;
	pajakMurni: number;
	totalHarga: number;
	totalHargaMurni: number;
	setSisaKontrak: number;
	sshLocked: number;
	createdAt: string;
	updatedAt: string;
	createdBy: string;
	updatedBy: string;
};

export type RkaSubGiatRinciRelationAkun = {
	id: string;
	kodeAkun: string;
	namaAkun: string;
	level: number;
};

export type RkaSubGiatRinciRelationKelompok = { id: string; nama: string; isPaket: number };

export type RkaSubGiatRinciRelationKeterangan = {
	id: string;
	nama: string;
	sipdId?: number | null;
};

export type RkaSubGiatRinciRelationDana = { id: string; kode: string; nama: string; pagu: number };

export type RkaSubGiatRinciRelationStandarHarga = {
	id: string;
	kodeStandarHarga: string;
	namaStandarHarga: string;
	spek: string | null;
	satuan: string;
	harga: number;
	nilaiTkdn: number;
	tipeStandarHarga: string;
};

export type RkaSubGiatRinciDetail = RkaSubGiatRinciRow & {
	akun: RkaSubGiatRinciRelationAkun | null;
	kelompok: RkaSubGiatRinciRelationKelompok | null;
	keterangan: RkaSubGiatRinciRelationKeterangan | null;
	rkaSubGiatDana: RkaSubGiatRinciRelationDana | null;
	standarHarga: RkaSubGiatRinciRelationStandarHarga | null;
	rkaSubGiat: {
		id: string;
		kodeSubGiat: string;
		namaSubGiat: string;
		kunciBl: number;
		kunciBlRinci: number;
		rkaSubGiatAktifId: string;
	} | null;
	createdByUser: { name: string; username: string | null } | null;
	updatedByUser: { name: string; username: string | null } | null;
};

export type RkaSubGiatRinciTreeRow = {
	id: string;
	noUrut: number;
	group: number;
	kode: string;
	uraian: string;
	namaDana: string;
	isPaket: number;
	spek: string;
	lokusAkunTeks: string | null;
	jenisBl: string;
	koefisien: string;
	koefisienMurni: string;
	satuan: string;
	satuanMurni: string;
	hargaSatuan: number;
	hargaSatuanMurni: number;
	pajak: number;
	pajakMurni: number;
	totalHarga: number;
	totalHargaMurni: number;
	selisih: number;
	volume: number[];
	volumeMurni: number | null;
	isDeleted: boolean;
	isSipdDanaMismatch: boolean;
	kelompokId: string;
	keteranganId: string;
};

export type RkaSubGiatRinciListResponse = {
	items: RkaSubGiatRinciTreeRow[];
	totalHarga: number;
	totalHargaMurni: number;
};

export type RkaSubGiatRinciCreateInput = {
	rkaSubGiatId: string;
	keteranganId: string;
	kelompokId: string;
	rkaSubGiatDanaId: string;
	akunId: string;
	jenisBl: JenisBl;
	lokusAkunTeks?: string | null;
	standarHargaId?: string | null;
	hargaSatuan: number;
	pajak?: number;
	sipdId?: number | null;
	sipdUnikId?: string | null;
	sipdAkunId?: number | null;
	sipdDanaId?: number | null;
	sipdStandarHargaId?: number | null;
	sipdBltId?: number | null;
	sipdJenisUsulId?: number | null;
	sipdStandarNfsId?: number | null;
	sipdUsulanId?: number | null;
	vol1: number;
	sat1: string;
	vol2?: number | null;
	sat2?: string | null;
	vol3?: number | null;
	sat3?: string | null;
	vol4?: number | null;
	sat4?: string | null;
};

export type RkaSubGiatRinciUpdateInput = Partial<Omit<RkaSubGiatRinciCreateInput, 'rkaSubGiatId'>>;

export type GetRkaSubGiatRinciListParams = { rkaSubGiatId: string };

export type GetRkaSubGiatRinciKelParams = {
	rkaSubGiatAktifId: string;
	search?: string;
	sort?: string;
	limit?: number;
	page?: number;
};

export type GetRkaSubGiatRinciKetParams = {
	rkaSubGiatAktifId: string;
	search?: string;
	sort?: string;
	limit?: number;
	page?: number;
};

export type RincianLockReasonCode =
	| 'JADWAL_LOCKED'
	| 'JADWAL_NOT_ACTIVE'
	| 'JADWAL_EXPIRED'
	| 'RKA_SUB_KEGIATAN_LOCKED'
	| 'RKA_SUB_KEGIATAN_RINCI_LOCKED';

export type RincianLockState = {
	isLocked: boolean;
	reasonCode: RincianLockReasonCode | null;
	reasonMessage: string | null;
};

export type RincianMetrics = {
	volume: number;
	koefisien: string;
	subtotal: number;
	nilaiPajak: number;
	totalHarga: number;
};
