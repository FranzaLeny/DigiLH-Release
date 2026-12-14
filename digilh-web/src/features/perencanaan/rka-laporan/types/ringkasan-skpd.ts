import type { LapRkaJadwal, LapRkaTapdAnggota } from './common';

export type LapRkaRingkasanSkpdItem = {
	id: string;
	group: number;
	kodeAkun: string;
	uraian: string;
	jumlahSebelum: number;
	jumlahSesudah: number;
	selisih: number;
};

export type LapRkaRingkasanSkpdRkaSkpd = {
	id: string;
	kodeSkpd: string;
	namaSkpd: string;
	batasanPagu: number;
	pagu: number;
	paguMurni: number;
};

export type LapRkaRingkasanSkpd = {
	ringkasanList: LapRkaRingkasanSkpdItem[];
	rkaSkpd: LapRkaRingkasanSkpdRkaSkpd;
	namaDaerah: string;
	kepalaSkpd: { nama: string; jabatan: string; nip: string; pangkat: string };
	anggotaTapd: LapRkaTapdAnggota[] | null;
	rkaJadwal: LapRkaJadwal;
};

export type GetLaporanRingkasanSkpdParams = {
	rkaSkpdId?: string;
	skpdId?: string;
	jadwalId?: string;
};
