export interface LapRkaRingkasanSkpdQuery {
	rkaSkpdId?: string;
	skpdId?: string;
	jadwalId?: string;
}

export interface LapRkaRingkasanSkpdItem {
	id: string;
	group: number;
	kodeAkun: string;
	uraian: string;
	jumlahSebelum: number;
	jumlahSesudah: number;
	selisih: number;
}

export interface LapRkaRingkasanSkpd {
	ringkasanList: LapRkaRingkasanSkpdItem[];
	rkaSkpd: {
		id: string;
		kodeSkpd: string;
		namaSkpd: string;
		batasanPagu: number;
		pagu: number;
		paguMurni: number;
	};
	namaDaerah: string;
	kepalaSkpd: { nama: string; jabatan: string; nip: string; pangkat: string };
	anggotaTapd: Array<{ id: string; nip: string; nama: string; jabatan: string }> | null;
	rkaJadwal: {
		id: string;
		namaSubTahap: string;
		isPerubahan: number;
		tahun: number;
		waktuMulai: string | Date;
		waktuSelesai: string | Date;
	};
}
