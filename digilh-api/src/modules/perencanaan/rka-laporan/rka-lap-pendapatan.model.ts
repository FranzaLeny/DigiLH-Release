export interface LapRkaPendapatanQuery {
	rkaSkpdId?: string;
	skpdId?: string;
	jadwalId?: string;
}

export interface LapRkaPendapatanItemRaw {
	id: string;
	akunId: string;
	kodeAkun: string;
	namaAkun: string;
	akunLevel: number;
	uraian: string;
	keterangan: string | null;
	volume: number;
	satuan: string;
	koefisien: string;
	nilai: number;
	total: number;
	volumeMurni: number | null;
	satuanMurni: string | null;
	koefisienMurni: string | null;
	nilaiMurni: number | null;
	totalMurni: number | null;
}

export interface LapRkaPendapatanAkunNode {
	kode: string;
	nama: string;
	level: number;
	totalHarga: number;
	totalHargaMurni: number;

	selisih: number;
	children: Map<string, LapRkaPendapatanAkunNode>;
	items: LapRkaPendapatanItemRaw[];
}

export interface LapRkaPendapatanRinciItem {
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
	koefisien: string;
	koefisienMurni: string;
	totalHargaMurni: number;
	selisih: number;
	isDeleted: boolean;
}

interface _LapRkaPendapatanSkpd {
	id: string;
	kodeSkpd: string;
	namaSkpd: string;
}

interface _LapRkaPendapatanJadwal {
	id: string;
	namaSubTahap: string;
	tahun: number;
	isPerubahan: number;
	waktuMulai: string | Date;
	waktuSelesai: string | Date;
}

interface _LapRkaPendapatanTapdAnggota {
	id: string;
	nip: string;
	nama: string;
	jabatan: string;
}

export interface LapRkaPendapatan {
	rincian: LapRkaPendapatanRinciItem[];
	rkaSkpd: _LapRkaPendapatanSkpd;
	namaDaerah: string;
	kepalaSkpd: { nama: string; jabatan: string; nip: string; pangkat: string };
	anggotaTapd: _LapRkaPendapatanTapdAnggota[] | null;
	rkaJadwal: _LapRkaPendapatanJadwal;
}
