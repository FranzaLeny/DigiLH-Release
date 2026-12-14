import { getConfig } from '@electron/services/config';

export const PETA_BASE_URL = 'https://service.sipd.kemendagri.go.id';

export const getPetaHeaders = async (
	tahun: number,
	authorization: boolean
): Promise<Record<string, string>> => {
	const headers: Record<string, string> = {
		Accept: 'application/json, text/plain, */*',
		Origin: 'https://sipd.kemendagri.go.id',
		Referer: 'https://sipd.kemendagri.go.id/'
	};

	if (!authorization) {
		return headers;
	}

	const res = await getConfig(`sipd_peta_token_${tahun}`);
	const token = res?.value;
	if (!token) throw new Error(`Token SIPD Peta tahun ${tahun} tidak ditemukan`);
	return { ...headers, Authorization: `Bearer ${token}` };
};
