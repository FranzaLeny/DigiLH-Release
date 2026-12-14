import type { LoginBackendPayload } from '@electron/fetchers/api/urls/auth';
import type { LoginByEmailPayload, LoginByUsernamePayload } from '@shared/types/api/auth';

import { apiFetch } from '../../fetchers/api';
import { sendProcess } from '../../utils/logger';
import { setConfig } from '../config';

export type { LoginBackendPayload };

export const getApiSession = async () => {
	return await apiFetch.get({ route: 'getSession' });
};

export const loginApi = async (payload: LoginByUsernamePayload | LoginByEmailPayload) => {
	sendProcess.start(payload, 'loginApi');
	const isEmail = 'email' in payload;
	const route = isEmail ? 'signInEmail' : 'signInUsername';
	await setConfig([
		{ key: 'api_backend_cookies', value: '' } // Reset cookie lama
	]);

	// 1. Lakukan Login menggunakan helper
	// Helper apiFetch otomatis akan menyimpan header set-cookie ke config
	const loginResponse = await apiFetch.post({ route, payload });
	if (!loginResponse.token) {
		throw new Error('Gagal login: Token tidak ditemukan dalam response');
	}

	sendProcess.success('Berhasil mendaftarkan perangkat scraper', 'loginApi');
	return loginResponse;
};

export const logoutApi = async () => {
	sendProcess.start({}, 'logoutApi');
	const res = await apiFetch.post({ route: 'signOut' });

	await setConfig('api_backend_cookies', '');
	sendProcess.success('Berhasil logout dari backend', 'logoutApi');
	return res;
};
