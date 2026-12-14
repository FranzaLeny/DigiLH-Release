export interface LapRkaSubGiatQuery {
	rkaSubGiatId?: string | string[];
	rkaSkpdId?: string;
	skpdId?: string;
	jadwalId?: string;
	withZeroData?: boolean;
}

export interface LapRkaSubGiatAkunNode {
	kodeSubGiat: string;
	kode: string;
	nama: string;
	level: number;
	totalHarga: number;
	totalHargaMurni: number;
	selisih: number;
	children: Map<string, LapRkaSubGiatAkunNode>;
	groups: Map<string, LapRkaSubGiatKelompokNode>;
}

export interface LapRkaSubGiatKelompokNode {
	id: string;
	nama: string;
	sipdDanaId: number | null;
	totalHarga: number;
	totalHargaMurni: number;
	selisih: number;
	keterangans: Map<string, LapRkaSubGiatKeteranganNode>;
}

export interface LapRkaSubGiatKeteranganNode {
	id: string;
	nama: string;
	totalHarga: number;
	totalHargaMurni: number;
	selisih: number;
	items: LapRkaSubGiatRinciItemRaw[];
}

export interface LapRkaSubGiatRinciItemRaw {
	id: string;
	rkaSubGiatId: string;
	kodeAkun: string;
	namaStandarHarga: string | null;
	spek: string | null;
	koefisien: string | null;
	koefisienMurni: string | null;
	sat1: string | null;
	sat2: string | null;
	sat3: string | null;
	sat4: string | null;
	vol1: number | null;
	vol2: number | null;
	vol3: number | null;
	vol4: number | null;
	volume: number | null;
	volumeMurni: number | null;
	hargaSatuan: number;
	hargaSatuanMurni: number;
	pajak: number | null;
	pajakMurni: number | null;
	totalHarga: number | null;
	totalHargaMurni: number | null;
	kelompokId: string;
	keteranganId: string;
	akunId: string;
	akunLevel: number;
	akunNama: string;
	kelompokNama: string;
	sipdDanaId: number | null;
	keteranganNama: string;
	rkaSubGiatDanaId: string;
	sipdStandarHargaId: number | null;
	sipdId: number | null;
}

export interface LapRkaSubGiatOutputRaw {
	id: string;
	tolakUkur: string | null;
	targetTeks: string | null;
}

interface _LapRkaJadwalRaw {
	id: string;
	waktuMulai: Date;
	waktuSelesai: Date;
	tahun: number;
	status: number;
	isPerubahan: number;
	namaSubTahap: string;
}

export interface LapRkaSubGiatDanaRaw {
	id: string;
	pagu: number;
	nama: string;
	sipdId: number | null;
	sipdSumberDanaId: number | null;
}

interface _LapRkaSubGiatLokasiRaw {
	namaKabKota: string | null;
	namaCamat: string | null;
	namaLurah: string | null;
}

interface _LapRkaSubGiatTagRaw {
	id: string;
	tag: string | null;
}
interface _LapRkaGiat {
	sasaran: string;
	rkaGiatCapaian: LapRkaSubGiatOutputRaw[];
	rkaGiatHasil: LapRkaSubGiatOutputRaw[];
	rkaGiatOutput: LapRkaSubGiatOutputRaw[];
}

interface _LapRkaSubGiatRaw {
	id: string;
	kodeUrusan: string;
	namaUrusan: string;
	kodeBidur: string;
	namaBidur: string;
	jadwalId: string;
	kodeSkpd: string;
	namaSkpd: string;
	kodeSubSkpd: string | null;
	namaSubSkpd: string | null;
	kodeProgram: string;
	namaProgram: string;
	kodeGiat: string;
	namaGiat: string;
	kodeSubGiat: string;
	namaSubGiat: string;
	waktuAwal: number;
	waktuAkhir: number;
	paguNLalu: number;
	paguIndikatif: number;
	paguNDepan: number;
	paguMurni: number;
	pagu: number;
	subSkpdId: string;
	rkaSkpdId: string;
}

interface _LapRkaTapdAnggotaRaw {
	id: string;
	nip: string;
	nama: string;
	jabatan: string;
}
interface _LapRkaKepalaSkpdRaw {
	skpdId: string | null;
	subSkpdId: string | null;
	kepalaSkpdPegawaiId: string | null;
	jabatanKepalaSkpd: string;
	namaKepalaSkpd: string;
	nipKepalaSkpd: string;
	pangkatKepalaSkpd: string | null;
}

interface _LapRkaSubGiatRkaSkpdRaw {
	id: string;
	batasanPagu: number;
	pagu: number | null;
	paguMurni: number | null;
	jadwalMurniId?: string | null;
}

export type SelectLapRkaSubGiat = Record<keyof _LapRkaSubGiatRaw, true>;
export type SelectLapRkaSubGiatOutput = Record<keyof LapRkaSubGiatOutputRaw, true>;
export type SelectLapRkaJadwal = Record<keyof _LapRkaJadwalRaw, true>;
export type SelectLapRkaSubGiatDana = Record<keyof LapRkaSubGiatDanaRaw, true>;
export type SelectLapRkaSubGiatLokasi = Record<keyof _LapRkaSubGiatLokasiRaw, true>;
export type SelectLapRkaSubGiatTag = Record<keyof _LapRkaSubGiatTagRaw, true>;
export type SelectLapRkaTapdAnggota = Record<keyof _LapRkaTapdAnggotaRaw, true>;
export type SelectLapRkaSubGiatRkaSkpd = Record<keyof _LapRkaSubGiatRkaSkpdRaw, true>;
export type SelectLapRkaKepalaSkpd = Record<keyof _LapRkaKepalaSkpdRaw, true>;

export type LapRkaSubGiatItemRaw = _LapRkaSubGiatRaw & {
	rkaSubGiatDana: Array<LapRkaSubGiatDanaRaw>;
	rkaSubGiatLokasi: Array<_LapRkaSubGiatLokasiRaw>;
	rkaSubGiatOutput: Array<LapRkaSubGiatOutputRaw> | null;
	rkaSubGiatTag: Array<_LapRkaSubGiatTagRaw> | null;
	rkaSubGiatMurni: {
		rkaSubGiatOutput: Array<LapRkaSubGiatOutputRaw> | null;
		rkaSubGiatTag: Array<_LapRkaSubGiatTagRaw> | null;
	} | null;
	rkaGiat: _LapRkaGiat;
	rkaGiatMurni: _LapRkaGiat | null;
};

export interface LapRkaSubGiatRinciItem {
	id: string;
	keteranganId: string;
	kelompokId: string;
	kode: string;
	namaDana: string;
	spek: string;
	koefisien: string;
	koefisienMurni: string;
	hargaSatuan: number;
	hargaSatuanMurni: number;
	pajak: number;
	pajakMurni: number;
	satuan: string;
	satuanMurni: string;
	volume: number[];

	noUrut: number;
	uraian: string;
	group: number;
	totalHarga: number;
	totalHargaMurni: number;
	selisih: number;
	isDeleted: boolean;
	isSipdDanaMismatch: boolean;
}

export interface LapRkaSubGiatSkpdRaw extends _LapRkaSubGiatRkaSkpdRaw {
	jadwal: _LapRkaJadwalRaw;
	tapd: { anggota: _LapRkaTapdAnggotaRaw[] } | null;
	daerah: { namaDaerah: string };
	kepalaSkpd: _LapRkaKepalaSkpdRaw;
}

export interface LapRkaSubGiatOutput {
	id: string;
	tolakUkur: string;
	targetTeks: string;
}

interface _LapRkaSubGiatTag {
	id: string;
	tag: string;
}
export interface LapRkaSubGiatItem {
	id: string;
	rkaSkpdId: string;
	subSkpdId: string;
	kodeSkpd: string;
	namaSkpd: string;
	kodeSubSkpd: string;
	namaSubSkpd: string;
	kodeProgram: string;
	namaProgram: string;
	kodeGiat: string;
	namaGiat: string;
	kodeSubGiat: string;
	kodeBidur: string;
	namaBidur: string;
	namaSubGiat: string;
	waktuAwal: number;
	waktuAkhir: number;
	paguNLalu: number;
	paguIndikatif: number;
	paguNDepan: number;
	paguMurni: number;
	pagu: number;
	kodeUrusan: string;
	namaUrusan: string;
	tahun: number;
	sasaran: string;
	sasaranMurni: string;
	dana: Array<{ id: string; pagu: number; nama: string; paguRinci: number }>;
	lokasi: string[];
	output: LapRkaSubGiatOutput[];
	outputMurni: LapRkaSubGiatOutput[];
	tag: _LapRkaSubGiatTag[];
	tagMurni: _LapRkaSubGiatTag[];
	capaian: LapRkaSubGiatOutput[];
	capaianMurni: LapRkaSubGiatOutput[];
	hasil: LapRkaSubGiatOutput[];
	hasilMurni: LapRkaSubGiatOutput[];
	outputGiat: LapRkaSubGiatOutput[];
	outputGiatMurni: LapRkaSubGiatOutput[];
	rincian: LapRkaSubGiatRinciItem[];
	catatan: string[];
}

type NonNullableFields<T> = {
	[K in keyof T]: NonNullable<T[K]>;
};

interface _LapRkaSubGiatRkaSkpd extends NonNullableFields<_LapRkaSubGiatRkaSkpdRaw> {
	kodeSkpd: string;
	namaSkpd: string;
}

export interface LapRkaSubGiat {
	subKegiatanList: LapRkaSubGiatItem[];
	rkaSkpd: _LapRkaSubGiatRkaSkpd;
	kepalaSkpd: { nama: string; jabatan: string; nip: string; pangkat: string };
	anggotaTapd: _LapRkaTapdAnggotaRaw[] | null;
	namaDaerah: string;
	rkaJadwal: {
		id: string;
		namaSubTahap: string;
		tahun: number;
		isPerubahan: number;
		waktuMulai: string | Date;
		waktuSelesai: string | Date;
	};
}
