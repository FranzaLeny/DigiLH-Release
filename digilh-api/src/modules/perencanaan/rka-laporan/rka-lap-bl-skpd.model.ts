export interface LapRkaBlSkpdQuery {
	rkaSkpdId?: string;
	skpdId?: string;
	jadwalId?: string;
	withZeroData?: boolean;
}

export interface LapRkaBlSkpdRinciTotalRaw {
	rkaSubGiatId: string;
	kodeAkun: string;
	totalHarga: number;
	totalHargaMurni: number;
}

export interface LapRkaBlSkpdItem {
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
}

export interface LapRkaBlSkpd {
	belanjaList: LapRkaBlSkpdItem[];
	rkaSkpd: {
		id: string;
		kodeSkpd: string;
		namaSkpd: string;
		batasanPagu: number;
		pagu: number;
		paguMurni: number;
	};
	kepalaSkpd: { nama: string; jabatan: string; nip: string; pangkat: string };
	namaDaerah: string;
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
