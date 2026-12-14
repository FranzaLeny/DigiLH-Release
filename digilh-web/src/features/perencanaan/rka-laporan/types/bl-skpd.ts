import type { LapRkaJadwal, LapRkaTapdAnggota } from './common';

export type LapRkaBlSkpdItem = {
	id: string;
	group: number;
	kodeUrusan: string;
	kodeBidur: string;
	kodeProgram: string;
	kodeGiat: string;
	kodeSubGiat: string;
	kodeSubSkpd: string;
	namaSubSkpd: string;
	uraian: string;
	sumberDana: string;
	lokasi: string;
	paguNLalu: number;

	paguOperasiSebelum: number;
	paguModalSebelum: number;
	paguBttSebelum: number;
	paguTransferSebelum: number;
	paguJumlahSebelum: number;

	paguOperasiSesudah: number;
	paguModalSesudah: number;
	paguBttSesudah: number;
	paguTransferSesudah: number;
	paguJumlahSesudah: number;

	selisih: number;

	paguNDepan: number;
};

export type LapRkaBlSkpdRkaSkpd = {
	id: string;
	kodeSkpd: string;
	namaSkpd: string;
	batasanPagu: number;
	pagu: number;
	paguMurni: number;
};

export type LapRkaBlSkpd = {
	belanjaList: LapRkaBlSkpdItem[];
	rkaSkpd: LapRkaBlSkpdRkaSkpd;
	namaDaerah: string;
	kepalaSkpd: { nama: string; jabatan: string; nip: string; pangkat: string };
	anggotaTapd: LapRkaTapdAnggota[] | null;
	rkaJadwal: LapRkaJadwal;
};

export type GetLaporanBlSkpdParams = {
	rkaSkpdId?: string;
	subSkpdId?: string;
	skpdId?: string;
	jadwalId?: string;
	withZeroData?: boolean;
};
