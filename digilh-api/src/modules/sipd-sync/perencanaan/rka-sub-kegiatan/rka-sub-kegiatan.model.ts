import type db from '@core/lib/db';
import type { DbTransaction } from '@core/lib/db';
import type {
	rkaSubGiat,
	rkaSubGiatDana,
	rkaSubGiatLabel,
	rkaSubGiatLokasi,
	rkaSubGiatOutput,
	rkaSubGiatTag
} from '@/modules/schema';

export type RkaSubGiatInsert = typeof rkaSubGiat.$inferInsert;
export type RkaSubGiatDanaInsert = typeof rkaSubGiatDana.$inferInsert;
export type RkaSubGiatLabelInsert = typeof rkaSubGiatLabel.$inferInsert;
export type RkaSubGiatLokasiInsert = typeof rkaSubGiatLokasi.$inferInsert;
export type RkaSubGiatOutputInsert = typeof rkaSubGiatOutput.$inferInsert;
export type RkaSubGiatTagInsert = typeof rkaSubGiatTag.$inferInsert;

export interface SyncRkaSubGiatItem {
	id: string;
	kodeSubGiat: string;
	namaSubGiat: string;
	outputTeks?: string | null;
	waktuAwal: number;
	waktuAkhir: number;

	pagu?: number;
	paguMurni?: number;
	paguIndikatif?: number;
	paguNDepan?: number;
	paguNLalu?: number;
	paguN2Depan?: number;
	paguN2Lalu?: number;
	rkpdMurni?: number;
	rkpdPak?: number;
	kuaMurni?: number;
	kuaPak?: number;

	daerahId: string;
	bidurId: string;
	skpdId: string;
	subSkpdId: string;
	programId: string;
	giatId: string;
	subGiatId: string;
	rkaGiatId: string;
	rkaSkpdId: string;
	rkaGiatMurniId?: string | null;
	rkaSubGiatMurniId?: string | null;
	rkaSubGiatAktifId?: string;
	rkaSkpdMurniId?: string | null;

	jadwalId: string;
	jadwalMurniId?: string | null;

	kunciBl?: number;
	kunciBlRinci?: number;

	kodeUrusan: string;
	namaUrusan: string;
	kodeBidur: string;
	namaBidur: string;
	kodeSkpd: string;
	namaSkpd: string;
	kodeSubSkpd?: string | null;
	namaSubSkpd?: string | null;
	kodeProgram: string;
	namaProgram: string;
	kodeGiat: string;
	namaGiat: string;
	kodeSbl: string;

	sipdDaerahId?: number | null;
	sipdBidurId?: number | null;
	sipdSkpdId?: number | null;
	sipdSubSkpdId?: number | null;
	sipdProgramId?: number | null;
	sipdGiatId?: number | null;
	sipdSubGiatId?: number | null;
	sipdBlId?: number | null;
	sipdSubBlId?: number | null;
}

export interface SyncRkaSubGiatDanaItem {
	id: string;
	pagu?: number;
	nama: string;
	kode: string;
	rkaSubGiatId: string;
	sumberDanaId: string;
	sipdId?: number | null;
	sipdSumberDanaId?: number | null;
}

export interface SyncRkaSubGiatLabelItem {
	id: string;
	rkaSubGiatId: string;
	namaLabelPusat?: string | null;
	namaLabelProv?: string | null;
	namaLabelKabKota?: string | null;
	sipdId?: number | null;
	sipdLabelPusatId?: number | null;
	sipdLabelProvId?: number | null;
	sipdLabelKabKotaId?: number | null;
}

export interface SyncRkaSubGiatLokasiItem {
	id: string;
	rkaSubGiatId: string;
	namaKabKota?: string | null;
	namaCamat?: string | null;
	namaLurah?: string | null;
	kabKotaId?: string | null;
	camatId?: string | null;
	lurahId?: string | null;
	sipdId?: number | null;
	sipdKabKotaId?: number | null;
	sipdCamatId?: number | null;
	sipdLurahId?: number | null;
}

export interface SyncRkaSubGiatOutputItem {
	id: string;
	rkaSubGiatId: string;
	tolakUkur?: string | null;
	target?: string | null;
	satuan?: string | null;
	targetTeks?: string | null;
	tolakUkurSub?: string | null;
	targetSub?: number | null;
	satuanSub?: string | null;
	targetSubTeks?: string | null;
	sipdId?: number | null;
}

export interface SyncRkaSubGiatTagItem {
	id: string;
	rkaSubGiatId: string;
	tag?: string | null;
	sipdId?: number | null;
}

export interface UpsertRkaSubGiatSipdParams {
	items: RkaSubGiatInsert[];
	client?: typeof db | DbTransaction;
}

export interface UpsertRkaSubGiatDanaSipdParams {
	items: RkaSubGiatDanaInsert[];
	client?: typeof db | DbTransaction;
}

export interface UpsertRkaSubGiatLabelSipdParams {
	items: RkaSubGiatLabelInsert[];
	client?: typeof db | DbTransaction;
}

export interface UpsertRkaSubGiatLokasiSipdParams {
	items: RkaSubGiatLokasiInsert[];
	client?: typeof db | DbTransaction;
}

export interface UpsertRkaSubGiatOutputSipdParams {
	items: RkaSubGiatOutputInsert[];
	client?: typeof db | DbTransaction;
}

export interface UpsertRkaSubGiatTagSipdParams {
	items: RkaSubGiatTagInsert[];
	client?: typeof db | DbTransaction;
}
