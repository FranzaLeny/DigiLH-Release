// POST https://sipd-ri.kemendagri.go.id/api/renja/laporan/rkaSkpd
export type LaporanRkaSkpdSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_skpd: number;
	id_sub_skpd?: number;
	is_anggaran?: number;
	id_jadwal?: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/laporan/rkaSkpd
export type LaporanRkaSkpdSipdResponse = {
	status: boolean;
	status_code: number;
	data: LaporanRkaSkpdSipd;
};

type LaporanRkaSkpdSipd = {
	pendapatan: ItemRkaSkpdPendapatan[];
	jumlah_pendapatan: number;
	rincian: ItemRkaSkpdPendapatan[];
	jumlah_belanja: number;
	defisit: number;
	pembiayaan: PembiayaanRkaSkpd;
	netto: number;
};

type PembiayaanRkaSkpd = { penerimaan: number; pengeluaran: number };

type ItemRkaSkpdPendapatan = {
	kode_1: string;
	kode_2: string;
	kode_3: string;
	uraian: string;
	jumlah: number | null;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/laporan/rkaPerubahanSkpd
export type LaporanRkaPerubahanSkpdSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_skpd: number;
	id_sub_skpd: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/laporan/rkaPerubahanSkpd
export type LaporanRkaPerubahanSkpdSipdResponse = {
	status: boolean;
	status_code: number;
	data: LaporanRkaPerubahanSkpdSipd[];
};

type LaporanRkaPerubahanSkpdSipd = {
	kode_akun: string;
	nama_akun: string;
	nilai_sebelum: number;
	nilai_sesudah: number;
	selisih: number;
	persentase: string;
	jenis: string;
};
