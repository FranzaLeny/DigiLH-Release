// POST https://sipd-ri.kemendagri.go.id/api/master/akun/list
export type ListAkunSipdPayload = {
	tahun: number;
	id_daerah: number;
	length?: number;
	start?: number;
	deleted_data?: boolean;
};

// POST https://sipd-ri.kemendagri.go.id/api/master/akun/list
export type ListAkunSipdResponse = {
	status: boolean;
	status_code: number;
	data: ListAkunSipdResponseData;
};

type ListAkunSipdResponseData = {
	recordsTotal: number;
	recordsFiltered: number;
	data: ItemAkunSipd[];
};

export type SipdRiAkun = ItemAkunSipd;
export type SipdAkun = ItemAkunSipd;

type ItemAkunSipd = {
	created_at?: string;
	created_ip?: string;
	created_user: number;
	id_akun: number;
	id_daerah: number;
	id_jns_dana?: string;
	id_unik?: string;
	is_bagi_hasil: number;
	is_bankeu_khusus: number;
	is_bankeu_umum: number;
	is_barjas: number;
	is_bl: number;
	is_bos: number;
	is_btt: number;
	is_bunga: number;
	is_gaji_asn: number;
	is_hibah_brg: number;
	is_hibah_uang: number;
	is_locked: number;
	is_modal_tanah: number;
	is_pembiayaan: number;
	is_pendapatan: number;
	is_sosial_brg: number;
	is_sosial_uang: number;
	is_subsidi: number;
	is_tkdn?: number;
	ket_akun?: string;
	kode_akun_lama?: string;
	kode_akun_revisi?: string;
	kode_akun: string;
	kunci_tahun?: number;
	level: number;
	mulai_tahun?: number;
	nama_akun: string;
	set_input: number;
	set_kab_kota: number;
	set_lokus?: string;
	set_prov: number;
	tahun: number;
	updated_at?: string;
	updated_ip?: string;
	updated_user: number;
};
