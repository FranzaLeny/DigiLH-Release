// POST https://sipd-ri.kemendagri.go.id/api/renja/laporan/rkaPendapatanSkpd
export type LaporanRkaPendapatanSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_skpd: number;
	id_jadwal?: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/laporan/rkaPendapatanSkpd
export type LaporanRkaPendapatanSipdResponse = {
	status: boolean;
	status_code: number;
	data: LaporanRkaPendapatanSipd;
};

type LaporanRkaPendapatanSipd = {
	pendapatan: ItemRkaPendapatanSkpdSipd[];
	jumlah_pendapatan: number;
	data_setup_tapd: unknown[];
};

type ItemRkaPendapatanSkpdSipd = {
	kode?: string | null;
	uraian?: string | null;
	volume?: string | null;
	satuan?: string | null;
	harga?: number | string | null;
	jumlah?: number | string | null;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/laporan/rkaPerubahanPendapatanSkpd
export type LaporanRkaPerubahanPendapatanSipdPayload = {
	tahun: number;
	id_daerah: number;
	id_skpd: number;
	id_sub_skpd: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/renja/laporan/rkaPerubahanPendapatanSkpd
export type LaporanRkaPerubahanPendapatanSipdResponse = {
	status: boolean;
	status_code: number;
	data: DataRkaPendapatanPergeseranSkpdSipd;
};

type DataRkaPendapatanPergeseranSkpdSipd = {
	data: ItemRkaPerubahanPendapatanSipd[];
	tapd: unknown[];
};

type ItemRkaPerubahanPendapatanSipd = {
	kode_akun: string;
	nama_akun: string;
	nilai_sebelum: number;
	nilai_sesudah: number;
	selisih: number;
	keterangan: string;
	koefisien: string;
	satuan: string;
};
