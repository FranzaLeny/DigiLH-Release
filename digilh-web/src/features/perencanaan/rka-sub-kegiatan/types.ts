import type { RkaJadwalListItem } from '../rka-jadwal/types';

export type RkaSubGiatRow = {
	id: string;
	createdAt: string;
	updatedAt: string;
	skpdId: string;
	kodeSkpd: string;
	createdBy: string;
	updatedBy: string;
	sipdDaerahId: number | null;
	sipdSkpdId: number | null;
	namaSkpd: string;
	syncAt: number | null;
	sipdBlId: number | null;
	giatId: string;
	jadwalId: string;
	kodeSubGiat: string;
	namaSubGiat: string;
	outputTeks: string | null;
	waktuAwal: number;
	waktuAkhir: number;
	pagu: number;
	paguMurni: number;
	paguIndikatif: number;
	paguNDepan: number;
	paguNLalu: number;
	paguN2Depan: number;
	paguN2Lalu: number;
	rkpdMurni: number;
	rkpdPak: number;
	kuaMurni: number;
	kuaPak: number;
	daerahId: string;
	bidurId: string;
	subSkpdId: string;
	programId: string;
	subGiatId: string;
	rkaGiatId: string;
	rkaGiatMurniId: string | null;
	rkaSubGiatMurniId: string | null;
	rkaSubGiatAktifId: string | null;
	jadwalMurniId: string | null;
	kunciBl: number;
	kunciBlRinci: number;
	kodeBidur: string;
	namaBidur: string;
	kodeSubSkpd: string | null;
	namaSubSkpd: string | null;
	kodeProgram: string;
	namaProgram: string;
	kodeGiat: string;
	namaGiat: string;
	kodeSbl: string;
	sipdBidurId: number | null;
	sipdSubSkpdId: number | null;
	sipdProgramId: number | null;
	sipdGiatId: number | null;
	sipdSubGiatId: number | null;
	sipdSubBlId: number | null;
	paguRincian?: string | number;
};

export type RkaSubGiatDanaRow = {
	id: string;
	rkaSubGiatId: string;
	sumberDanaId: string;
	sipdSumberDanaId: number;
	kode: string;
	nama: string;
	pagu: number;
	paguMurni: number;
	sipdId: number | null;
};

export type RkaSubGiatLokasiRow = {
	id: string;
	rkaSubGiatId: string;
	kabKotaTeks: string | null;
	kecamatanTeks: string | null;
	kelurahanTeks: string | null;
};

export type RkaSubGiatOutputRow = {
	id: string;
	rkaSubGiatId: string;
	tolokUkur: string | null;
	target: string | null;
	satuan: string | null;
};

export type RkaSubGiatCreateInput = CreateInput<
	RkaSubGiatRow,
	| 'daerahId'
	| 'bidurId'
	| 'subGiatId'
	| 'giatId'
	| 'programId'
	| 'skpdId'
	| 'subSkpdId'
	| 'rkaGiatId'
	| 'jadwalId'
	| 'waktuAwal'
	| 'waktuAkhir'
	| 'kodeSbl'
	| 'kodeSubGiat'
	| 'namaSubGiat'
	| 'kodeGiat'
	| 'namaGiat'
	| 'kodeProgram'
	| 'namaProgram'
	| 'kodeSkpd'
	| 'namaSkpd'
	| 'pagu'
>;

export type RkaSubGiatUpdateInput = Partial<RkaSubGiatCreateInput>;

export type RkaSubGiatListItem = RkaSubGiatRow;

export type RkaSubGiat = RkaSubGiatRow & {
	createdByUser: { name: string; username: string | null };
	updatedByUser: { name: string; username: string | null };
	rkaGiat: unknown;
	rkaGiatMurni: unknown;
	rkaSubGiatMurni: RkaSubGiatListItem | null;
	rkaSubGiatAktif: RkaSubGiatListItem | null;
	rkaJadwal: RkaJadwalListItem;
	rkaJadwalMurni: RkaJadwalListItem | null;
	rkaSubGiatDana?: RkaSubGiatDanaRow[];
	rkaSubGiatLokasi?: RkaSubGiatLokasiRow[];
	rkaSubGiatOutput?: RkaSubGiatOutputRow[];
};

export type GetRkaSubGiatListParams = {
	page?: number;
	limit?: number;
	search?: string;
	tahun?: number;
	jadwalId?: string;
	rkaGiatId?: string | string[];
	skpdId?: string;
	subSkpdId?: string;
	rkaSkpdId?: string;
	sort?: string;
};
