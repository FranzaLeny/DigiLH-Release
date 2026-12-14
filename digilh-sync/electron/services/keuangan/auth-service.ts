import type {
	ItemPreLoginSipdPetaResponse,
	PreLoginSipdPetaPayload,
	PreLoginSipdPetaResponse,
	SipdPetaProfile
} from '@shared/types/sipd-penatausahaan/auth';

import { sipdPetaFetch } from '../../fetchers/sipd-peta';
import { sendProcess } from '../../utils/logger';
import { setConfig } from '../config';

export interface GetSipdPetaCaptchaParams {
	tahun?: number;
}

export const getSipdPetaCaptcha = async (
	params: GetSipdPetaCaptchaParams = {}
): Promise<{ captcha_id: string; captcha_image: string }> => {
	const tahun = params.tahun || 0;
	sendProcess.start(params, 'getSipdPetaCaptcha');
	const data = await sipdPetaFetch.get({ route: 'getCaptcha', tahun, authorization: false });

	return { captcha_id: data.id, captcha_image: data.base64 };
};

export const preLoginSipdPeta = async (
	payload: PreLoginSipdPetaPayload
): Promise<{ data: PreLoginSipdPetaResponse }> => {
	sendProcess.start(payload, 'preLoginSipdPeta');

	const users = await sipdPetaFetch.post({ route: 'preLogin', ...payload, authorization: false });

	if (!Array.isArray(users) || users.length === 0) {
		throw new Error('Pre-login gagal: Tidak ada role/skpd yang ditemukan untuk user ini.');
	}

	sendProcess.success(users.length, 'preLoginSipdPeta');
	return { data: users };
};

export type LoginSipdPetaParams = {
	payload: PreLoginSipdPetaPayload;
	pegawai: ItemPreLoginSipdPetaResponse;
};

const saveProfileSipdPeta = async ({
	tahun,
	pegawai
}: {
	tahun: number;
	pegawai: ItemPreLoginSipdPetaResponse;
}) => {
	const sipdProfile = await sipdPetaFetch.get({ route: 'profile', tahun });
	const profile: SipdPetaProfile = { ...pegawai, ...sipdProfile };
	await setConfig(`sipd_peta_profile_${tahun}`, JSON.stringify(profile));
};

export const loginSipdPeta = async ({
	payload,
	pegawai
}: LoginSipdPetaParams): Promise<{ success: boolean }> => {
	sendProcess.start({ payload, pegawai }, 'loginSipdPeta');

	const data = await sipdPetaFetch.post({
		route: 'login',
		...payload,
		id_daerah: pegawai.id_daerah,
		id_role: pegawai.id_role,
		id_skpd: pegawai.id_skpd,
		id_pegawai: pegawai.id_pegawai,
		authorization: false
	});

	if (!data?.token) {
		const msg = 'Login SIPD Peta gagal: Token tidak ditemukan dalam response server';
		throw new Error(msg);
	}

	const token = data.token;
	const activeTahun = payload.tahun || new Date().getFullYear();

	await setConfig(`sipd_peta_token_${activeTahun}`, token);

	await saveProfileSipdPeta({ tahun: payload.tahun, pegawai });
	sendProcess.success(`Login ${pegawai.nama_skpd} (${pegawai.nama_role})`, 'loginSipdPeta');

	return { success: true };
};
