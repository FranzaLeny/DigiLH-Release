export type { SipdPetaProfile } from './auth';

// GET https://service.sipd.kemendagri.go.id/referensi/strict/skpd/list/{id_daerah}/{tahun}
export type ListSkpdSipdPetaPayload = { id_daerah?: number; tahun?: number };

export type SkpdPeta = { id_skpd: number; kode_skpd: string; nama_skpd: string };

// GET https://service.sipd.kemendagri.go.id/referensi/strict/dpa/penarikan/belanja/skpd/{id_skpd}
export type GetDpaSkpdSipdPetaPayload = { id_skpd: number };

export type ResponseGetBlSkpdPeta = {
	id_skpd: number;
	nama_skpd: string;
	kode_skpd: string;
	items: ItemBlSubGiatSipdPeta[];
};

export type ItemBlSubGiatSipdPeta = {
	id_daerah: number;
	tahun: number;
	id_unit: number;
	id_skpd: number;
	kode_skpd: string;
	nama_skpd: string;
	id_sub_skpd: number;
	kode_sub_skpd: string;
	nama_sub_skpd: string;
	id_urusan: number;
	id_bidang_urusan: number;
	kode_bidang_urusan: string;
	nama_bidang_urusan: string;
	id_program: number;
	kode_program: string;
	nama_program: string;
	id_giat: number;
	kode_giat: string;
	nama_giat: string;
	id_sub_giat: number;
	kode_sub_giat: string;
	nama_sub_giat: string;
	nilai: number;
	nilai_rak: number;
	status: number;
	rak_belum_sesuai: number;
};

// GET https://service.sipd.kemendagri.go.id/referensi/strict/dpa/penarikan/belanja?page={page}&limit={limit}
export type ListRakSkpdSipdPetaPayload = { page?: number; limit?: number };

export type ResponseRakSipdPeta = {
	id_daerah: number;
	tahun: number;
	id_skpd: number;
	kode_skpd: string;
	nama_skpd: string;
	nilai: number;
	nilai_rak: number;
	status: number;
};

// GET https://service.sipd.kemendagri.go.id/referensi/strict/dpa/penarikan/belanja/sub-giat?id_unit={id_unit}&id_skpd={id_skpd}
export type GetRakBlSubGiatSipdPetaPayload = {
	id_unit: number;
	id_skpd: number;
	id_sub_skpd: number;
	id_urusan: number;
	id_bidang_urusan: number;
	id_program: number;
	id_giat: number;
	id_sub_giat: number;
};

export type RakBlSubGiatSipdPeta = {
	'1': number;
	'2': number;
	'3': number;
	'4': number;
	'5': number;
	'6': number;
	'7': number;
	'8': number;
	'9': number;
	'10': number;
	'11': number;
	'12': number;
	id_daerah: number;
	tahun: number;
	id_unit: number;
	id_skpd: number;
	kode_skpd: string;
	nama_skpd: string;
	id_sub_skpd: number;
	kode_sub_skpd: string;
	nama_sub_skpd: string;
	id_urusan: number;
	id_bidang_urusan: number;
	kode_bidang_urusan: string;
	nama_bidang_urusan: string;
	id_program: number;
	kode_program: string;
	nama_program: string;
	id_giat: number;
	kode_giat: string;
	nama_giat: string;
	id_sub_giat: number;
	kode_sub_giat: string;
	nama_sub_giat: string;
	id_akun: number;
	kode_akun: string;
	nama_akun: string;
	nilai: number;
	nilai_rak: number;
	id_rak_belanja: number;
	is_valid_skpd: number;
	is_valid_sekda: number;
	is_valid_bud: number;
};

// GET https://service.sipd.kemendagri.go.id/pengeluaran/strict/lpj/adm-fungs/0?id_pegawai={id_pegawai}&bulan={bulan}&type={type}
export type GetSpjFungsionalSipdPetaPayload = {
	id_pegawai: number;
	bulan: number;
	type?: string;
	id_skpd: number;
};

export type SpjFungsionalSipdPeta = {
	nama_daerah: string;
	nama_skpd: string;
	kode_skpd: string;
	tahun: number;
	logo: string;
	nama_pa_kpa: string;
	nip_pa_kpa: string;
	jabatan_pa_kpa: string;
	nama_bp_bpp: string;
	nip_bp_bpp: string;
	jabatan_bp_bpp: string;
	pembukuan1: Pembukuan1SpjFungsionalSipdPeta[];
	pembukuan2: Pembukuan1SpjFungsionalSipdPeta[];
	pembukuan3: Pembukuan3SpjFungsionalSipdPeta[];
	pembukuan4: Pembukuan4SpjFungsionalSipdPeta[];
	pembukuan5: Pembukuan5SpjFungsionalSipdPeta[];
	pembukuan6: Pembukuan3SpjFungsionalSipdPeta[];
	pembukuan7: Pembukuan4SpjFungsionalSipdPeta[];
	pembukuan8: Pembukuan5SpjFungsionalSipdPeta[];
	pembukuan9: Pembukuan3SpjFungsionalSipdPeta[];
	pembukuan10: Pembukuan10SpjFungsionalSipdPeta[];
	pembukuan11: Pembukuan3SpjFungsionalSipdPeta[];
};

export type Pembukuan10SpjFungsionalSipdPeta = {
	urut: number;
	jenis: string;
	pengembalian_realisasi_gaji_bulan_sebelumnya: number;
	pengembalian_realisasi_gaji_bulan_ini: number;
	pengembalian_realisasi_gaji_sd_saat_ini: number;
	pengembalian_realisasi_selain_gaji_bulan_sebelumnya: number;
	pengembalian_realisasi_selain_gaji_bulan_ini: number;
	pengembalian_realisasi_selain_gaji_sd_saat_ini: number;
	pengembalian_realisasi_upgutu_bulan_sebelumnya: number;
	pengembalian_realisasi_upgutu_bulan_ini: number;
	pengembalian_realisasi_upgutu_sd_saat_ini: number;
};

export type Pembukuan5SpjFungsionalSipdPeta = {
	id_pajak_potongan: number;
	nama_pajak_potongan: string;
	realisasi_pajak_gaji_bulan_sebelumnya: number;
	realisasi_pajak_gaji_bulan_ini: number;
	realisasi_pajak_gaji_sd_saat_ini: number;
	realisasi_pajak_selain_gaji_bulan_sebelumnya: number;
	realisasi_pajak_selain_gaji_bulan_ini: number;
	realisasi_pajak_selain_gaji_sd_saat_ini: number;
	realisasi_pajak_upgutu_bulan_sebelumnya: number;
	realisasi_pajak_upgutu_bulan_ini: number;
	realisasi_pajak_upgutu_sd_saat_ini: number;
};

export type Pembukuan4SpjFungsionalSipdPeta = {
	id_pajak_potongan: number;
	nama_pajak_potongan: string;
	realisasi_potongan_gaji_bulan_sebelumnya: number;
	realisasi_potongan_gaji_bulan_ini: number;
	realisasi_potongan_gaji_sd_saat_ini: number;
	realisasi_potongan_selain_gaji_bulan_sebelumnya: number;
	realisasi_potongan_selain_gaji_bulan_ini: number;
	realisasi_potongan_selain_gaji_sd_saat_ini: number;
	realisasi_potongan_upgutu_bulan_sebelumnya: number;
	realisasi_potongan_upgutu_bulan_ini: number;
	realisasi_potongan_upgutu_sd_saat_ini: number;
};

export type Pembukuan3SpjFungsionalSipdPeta = {
	urut: number;
	jenis: string;
	realisasi_gaji_bulan_sebelumnya: number;
	realisasi_gaji_bulan_ini: number;
	realisasi_gaji_sd_saat_ini: number;
	realisasi_ls_selain_gaji_bulan_sebelumnya: number;
	realisasi_ls_selain_gaji_bulan_ini: number;
	realisasi_ls_selain_gaji_sd_saat_ini: number;
	realisasi_up_gu_tu_bulan_sebelumnya: number;
	realisasi_up_gu_tu_bulan_ini: number;
	realisasi_up_gu_tu_sd_saat_ini: number;
};

export type Pembukuan1SpjFungsionalSipdPeta = {
	kode_akun: string;
	nama_akun: string;
	alokasi_anggaran: number;
	realisasi_gaji_bulan_sebelumnya: number;
	realisasi_gaji_bulan_ini: number;
	realisasi_gaji_sd_saat_ini: number;
	realisasi_ls_selain_gaji_bulan_sebelumnya: number;
	realisasi_ls_selain_gaji_bulan_ini: number;
	realisasi_ls_selain_gaji_sd_saat_ini: number;
	realisasi_up_gu_tu_bulan_sebelumnya: number;
	realisasi_up_gu_tu_bulan_ini: number;
	realisasi_up_gu_tu_sd_saat_ini: number;
	jumlah_sd_saat_ini: number;
	sisa_pagu_anggaran: number;
	bku_jenis: number;
	kode_unik: string;
};

export interface PembukuanSpj
	extends Pembukuan1SpjFungsionalSipdPeta,
		Pembukuan3SpjFungsionalSipdPeta,
		Pembukuan4SpjFungsionalSipdPeta,
		Pembukuan5SpjFungsionalSipdPeta,
		Pembukuan10SpjFungsionalSipdPeta {}

// GET https://service.sipd.kemendagri.go.id/referensi/strict/laporan/dpa/dpa/jadwal-pergeseran
export interface GetJadwalPergeseranDpaSipdPetaPayload extends Record<string, unknown> {}

export type JadwalPergeseranDpa = {
	tahapan: string;
	jadwal_sipd_penatausahaan: string;
	id_tahap_sipd: string;
	is_locked: number;
	id_jadwal: number;
	id_jadwal_sipd: number;
};

export interface SipdRakItem extends Record<string, unknown> {}

export interface SipdSpjItem extends Record<string, unknown> {
	_bulan?: number;
}
