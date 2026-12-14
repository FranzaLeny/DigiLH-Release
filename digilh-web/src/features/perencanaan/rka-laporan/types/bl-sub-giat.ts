import type { LapRkaJadwal, LapRkaTapdAnggota } from './common';

export type LapRkaSubGiatRincianRow = {
	noUrut: number;
	uraian: string;
	group: number;
	totalHarga: number;
	totalHargaMurni: number;
	selisih: number;
	isDeleted: boolean;
	kode: string;
	namaDana: string;
	spek: string;
	koefisien: string;
	koefisienMurni: string;
	hargaSatuan: number;
	hargaSatuanMurni: number;
	pajak: number;
	pajakMurni: number;
	satuan: string[];
	satuanMurni: string[];
	volume: number[];
	volumeMurni: number[];
};

export type LapRkaSubGiatOutput = { id: string; tolakUkur: string; targetTeks: string };

export type LapRkaSubGiatDana = { id: string; pagu: number; nama: string; paguRinci: number };

export type LapRkaSubGiatTag = { id: string; tag: string };

export type LapRkaSubGiatRinciItem = {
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
};

export type LapRkaSubGiatItem = {
	id: string;
	tahun: number;
	kodeUrusan: string;
	namaUrusan: string;
	kodeBidur: string;
	namaBidur: string;
	kodeProgram: string;
	namaProgram: string;
	kodeGiat: string;
	namaGiat: string;
	kodeSubGiat: string;
	namaSubGiat: string;

	kodeSkpd: string;
	namaSkpd: string;
	kodeSubSkpd: string;
	namaSubSkpd: string;

	pagu: number;
	paguMurni: number;

	sasaran: string;
	lokasi: string[];

	waktuAwal: number;
	waktuAkhir: number;

	paguNLalu: number;
	paguNDepan: number;

	output: LapRkaSubGiatOutput[];
	outputGiat: LapRkaSubGiatOutput[];
	capaian: LapRkaSubGiatOutput[];
	hasil: LapRkaSubGiatOutput[];

	outputMurni: LapRkaSubGiatOutput[];
	outputGiatMurni: LapRkaSubGiatOutput[];
	capaianMurni: LapRkaSubGiatOutput[];
	hasilMurni: LapRkaSubGiatOutput[];

	catatan: string[];

	dana: LapRkaSubGiatDana[];
	tag: LapRkaSubGiatTag[];

	rincian: LapRkaSubGiatRinciItem[];
};

export type LapRkaSubGiatRkaSkpd = {
	id: string;
	kodeSkpd: string;
	namaSkpd: string;
	batasanPagu: number;
	pagu: number;
	paguMurni: number;
};

export type LapRkaSubGiat = {
	subKegiatanList: LapRkaSubGiatItem[];
	rkaSkpd: LapRkaSubGiatRkaSkpd;
	kepalaSkpd: { nama: string; jabatan: string; nip: string; pangkat: string };
	anggotaTapd: LapRkaTapdAnggota[] | null;
	rkaJadwal: LapRkaJadwal;
};

export type GetLaporanSubGiatParams = {
	subSkpdId?: string;
	skpdId?: string;
	subGiatId?: string;
	jadwalId?: string;
	rkaSkpdId?: string;
	rkaSubGiatId?: string;
	withZeroData?: boolean;
};
