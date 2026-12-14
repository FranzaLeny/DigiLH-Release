import crypto from 'node:crypto';

import { getAppConfig } from '@shared/utils/app-config';

export const DEFAULT_USER_AGENT =
	'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
export const DEFAULT_ID_DAERAH = 424;

const MD5 = (text: string): string => {
	return crypto.createHash('md5').update(text).digest('hex');
};

const SHA1 = (text: string): string => {
	return crypto.createHash('sha1').update(text).digest('hex');
};

const encryptDoubleBase64 = (text: string): string => {
	return btoa(btoa(text));
};

const generateRandomString = (length: number): string => {
	const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
	let result = '';
	for (let i = 0; i < length; i++) {
		result += chars.charAt(Math.floor(Math.random() * chars.length));
	}
	return result;
};

export type GenerateKeysSipdParams = { id_user: number; id_level: number; tahun: number };

/**
 * Generates the complex X-Api-Key required by SIPD-RI endpoints
 */
export const generateApiKey = (params: GenerateKeysSipdParams): string => {
	const { id_level, id_user, tahun } = params;
	const id_daerah = getAppConfig().id_daerah;
	const userAgent = getAppConfig().user_agent;
	const keyObj = {
		sidx: encryptDoubleBase64(id_user.toString()),
		sidl: encryptDoubleBase64(id_level.toString()),
		sidd: encryptDoubleBase64(id_daerah.toString()),
		idd: encryptDoubleBase64(id_daerah.toString())
	};
	const secret_key = encryptDoubleBase64(JSON.stringify(keyObj));

	const token_key_1 = SHA1(MD5(userAgent)) + MD5(`kdx${id_daerah}`);
	const token_key_2 = SHA1(`T#2Kc&us${MD5(`mDx${id_daerah}`)}`);

	const timestamp = Math.ceil(Date.now() / 1000) + 30;

	const security_key = [
		id_daerah,
		tahun,
		btoa(timestamp.toString()),
		generateRandomString(10),
		Math.floor(Math.random() * 1e5)
	].join('|');

	const apiKeyPayload = {
		token: generateRandomString(15),
		id_daerah,
		tahun,
		id_app: Math.floor(Math.random() * 1e5),
		is_app: 1,
		secret_key,
		security_key,
		token_key_1,
		token_key_2
	};

	return encryptDoubleBase64(JSON.stringify(apiKeyPayload));
};
