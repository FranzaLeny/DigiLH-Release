import type {
	LoginSipdPetaPayload,
	LoginSipdPetaResponse,
	PreLoginSipdPetaPayload,
	PreLoginSipdPetaResponse
} from '@shared/types/sipd-penatausahaan/auth';

import type { TypeGetSipdUrls, TypePostSipdUrls } from './types';

// //POST https://service.sipd.kemendagri.go.id/auth/auth/pre-login
// interface PreLoginSipdPetaPayload {
// 	tahun: number;
// 	username: string;
// 	password: string;
// 	id_daerah: number;
// 	id_role: number;
// 	id_skpd: number;
// 	id_pegawai: number;
// 	captcha_id: string;
// 	captcha_solution: string;
// 	remember_me: boolean;
// 	pegawai: PreLoginSipdPeta[];
// 	selected_pegawai: PreLoginSipdPeta;
// }

// interface PreLoginSipdPeta {
// 	id_pegawai: number;
// 	id_user: number;
// 	id_daerah: number;
// 	id_skpd: number;
// 	kode_skpd: string;
// 	nama_skpd: string;
// 	id_role: number;
// 	nama_role: string;
// }

// type PreLoginSipdPetaResponse = PreLoginSipdPeta[];

// //POST https://service.sipd.kemendagri.go.id/auth/auth/login
// type LoginSipdPetaPayload = PreLoginSipdPetaPayload & {
// 	id_daerah: number;
// 	id_role: number;
// 	id_skpd: number;
// 	id_pegawai: number;
// };

// interface LoginSipdPetaResponse {
// 	token: string;
// 	refresh_token: string;
// }
interface CaptchaSipdPeta {
	audio: string;
	base64: string;
	id: string;
}
export type TypesGet = {
	getCaptcha: { response: CaptchaSipdPeta; payload: { tahun?: number } };
	profile: {
		payload: { tahun?: number };
		response: {
			id_user: number;
			id_daerah: number;
			nip_user: string;
			nama_user: string;
			id_pang_gol: number;
			nik_user: string;
			npwp_user: string;
			alamat: string;
			lahir_user: string;
		};
	};
};

export type TypesPost = {
	preLogin: { payload: PreLoginSipdPetaPayload; response: PreLoginSipdPetaResponse };
	login: { payload: LoginSipdPetaPayload; response: LoginSipdPetaResponse };
};

export const getUrls: TypeGetSipdUrls<TypesGet> = {
	getCaptcha: { url: '/auth/captcha/new' },
	profile: { url: '/auth/strict/user/profile' }
};

export const postUrls: TypePostSipdUrls<TypesPost> = {
	preLogin: { url: '/auth/auth/pre-login' },
	login: { url: '/auth/auth/login' }
};
