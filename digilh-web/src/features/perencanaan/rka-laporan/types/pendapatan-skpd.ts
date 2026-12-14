import type { LapRkaJadwal, LapRkaTapdAnggota } from './common';

export type LapRkaPendapatanRinciItem = {
	id: string;
	noUrut: number;
	uraian: string;
	group: number;
	kode: string;
	volume: number;
	satuan: string;
	nilai: number;
	totalHarga: number;
	volumeMurni: number;
	satuanMurni: string;
	nilaiMurni: number;
	totalHargaMurni: number;
	selisih: number;
	isDeleted: boolean;
	koefisien: string;
	koefisienMurni: string;
};

export type LapRkaPendapatanRkaSkpd = { id: string; kodeSkpd: string; namaSkpd: string };

export type LapRkaPendapatan = {
	rincian: LapRkaPendapatanRinciItem[];
	rkaSkpd: LapRkaPendapatanRkaSkpd;
	namaDaerah: string;
	kepalaSkpd: { nama: string; jabatan: string; nip: string; pangkat: string };
	anggotaTapd: LapRkaTapdAnggota[] | null;
	rkaJadwal: LapRkaJadwal;
};

export type GetLaporanPendapatanSkpdParams = {
	rkaSkpdId?: string;
	skpdId?: string;
	jadwalId?: string;
};
