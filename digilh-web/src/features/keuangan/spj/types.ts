export type LaporanSpjItem = {
	level: number;
	kodeUrut: string;
	isGroup: boolean;
	anggaran: number[];
	sisa: number[];
	realisasi: number[];
	lsGaji: number[];
	lsLain: number[];
	upGuTu: number[];
	realisasiTotal: number[];
	lsGajiTotal: number[];
	lsLainTotal: number[];
	upGuTuTotal: number[];
	kode: string;
	uraian: string;
	pagu: number;
};
type Spj = {
	'bku.001': LaporanSpjItem[];
	'bku.002': LaporanSpjItem[];
	'bku.003': LaporanSpjItem[];
	'bku.004': LaporanSpjItem[];
	'bku.005': LaporanSpjItem[];
	'bku.006': LaporanSpjItem[];
	'bku.007': LaporanSpjItem[];
	'bku.008': LaporanSpjItem[];
	'bku.009': LaporanSpjItem[];
	'bku.010': LaporanSpjItem[];
	'bku.011': LaporanSpjItem[];
	'bku.012': LaporanSpjItem[];
};
export type LaporanSpjGroup = {
	namaSkpd: string;
	kodeSkpd: string;
	nipKepalaSkpd: string;
	jabatanKepalaSkpd: string;
	pangkatKepalaSkpd: string;
	spj: Spj;
};

export type LaporanSpjResponse = { items: LaporanSpjGroup };
