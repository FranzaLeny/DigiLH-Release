// POST https://sipd-ri.kemendagri.go.id/api/jadwal/anggaran_jadwal/cek_aktif
export type JadwalAnggranCekAktifSipdPayload = {
	id_daerah: number;
	tahun: number;
	is_anggaran?: number;
};

// POST https://sipd-ri.kemendagri.go.id/api/jadwal/anggaran_jadwal/cek_aktif
export type JadwalAnggranCekAktifSipdResponse = {
	status: boolean;
	status_code: number;
	data: JadwalAnggranSipd[];
};

// POST https://sipd-ri.kemendagri.go.id/api/jadwal/anggaran_jadwal/list
export type ListJadwalAnggranSipdPayload = { id_daerah: number; tahun: number };

// POST https://sipd-ri.kemendagri.go.id/api/jadwal/anggaran_jadwal/list
export type ListJadwalAnggranSipdResponse = {
	status: boolean;
	status_code: number;
	data: JadwalAnggranSipd[];
};

export type SipdJadwal = JadwalAnggranSipd;

export type JadwalAnggranSipd = {
	id_jadwal: number;
	id_unik: string;
	tahun: number;
	id_daerah: number;
	id_tahap: number;
	nama_sub_tahap: string;
	waktu_mulai: string;
	waktu_selesai: string;
	is_perubahan: number;
	id_jadwal_murni: number;
	is_pembahasan: number;
	id_jadwal_pembahasan: number;
	is_locked: number;
	is_public: number;
	created_user?: number;
	created_at?: string;
	updated_user?: number;
	updated_at?: string;
	is_rinci_bl: number;
	id_sub_rkpd: number;
	no_registrasi: string;
	no_perda: string;
	tgl_perda?: string | null;
	no_perkada: string;
	tgl_perkada?: string | null;
	tgl_rka?: string | null;
	tandai_jadwal: number;
	id_jadwal_rpjmd: number;
	rkpd_murni: number;
	rkpd_pak: number;
	nama_daerah?: string | null;
	nama_tahap?: string | null;
	nama_jadwal_murni?: string | null;
	nama_jadwal_pembahasan?: string | null;
	nama_sub_rkpd?: string | null;
	nama_jadwal_rpjmd?: string | null;
	kua_murni?: string | null;
	kua_pak?: string | null;
	rollback_text?: string | null;
	rollback_jadwal?: string | null;
	rollback_teks?: string | null;
	geser_khusus: number;
};
