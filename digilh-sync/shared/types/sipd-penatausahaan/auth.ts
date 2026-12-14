// POST https://service.sipd.kemendagri.go.id/auth/auth/pre-login
export type PreLoginSipdPetaPayload = {
	tahun: number;
	username: string;
	password: string;
	// id_daerah: number;
	// id_role: number;
	// id_skpd: number;
	// id_pegawai: number;
	captcha_id: string;
	captcha_solution: string;
	remember_me: boolean;
	// pegawai: PreLoginSipdPeta[];
	// selected_pegawai: PreLoginSipdPeta;
};

export type PreLoginSipdPetaResponse = ItemPreLoginSipdPetaResponse[];

export type ItemPreLoginSipdPetaResponse = {
	id_pegawai: number;
	id_user: number;
	id_daerah: number;
	id_skpd: number;
	kode_skpd: string;
	nama_skpd: string;
	id_role: number;
	nama_role: string;
};

// POST https://service.sipd.kemendagri.go.id/auth/auth/login
export type LoginSipdPetaPayload = PreLoginSipdPetaPayload & {
	id_daerah: number;
	id_role: number;
	id_skpd: number;
	id_pegawai: number;
};

export type LoginSipdPetaResponse = { token: string; refresh_token: string };

export type JwtSipdPeta = {
	iss: string;
	sub: string;
	exp: number;
	iat: number;
	tahun: number;
	id_user: number;
	id_daerah: number;
	kode_provinsi: string;
	id_skpd: number;
	id_role: number;
	id_pegawai: number;
	sub_domain_daerah: string;
};

export type SipdPetaProfile = {
	id_user: number;
	id_daerah: number;
	nip_user: string;
	nama_user: string;
	id_pang_gol: number;
	nik_user: string;
	npwp_user: string;
	alamat: string;
	lahir_user: string;
	id_pegawai: number;
	id_skpd: number;
	kode_skpd: string;
	nama_skpd: string;
	id_role: number;
	nama_role: string;
	nama_pegawai?: string;
};
