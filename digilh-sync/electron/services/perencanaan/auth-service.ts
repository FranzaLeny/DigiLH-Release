import type { LoginSipdPayload } from '@shared/types/sipd-perencanaan/auth';

import { sipdRiFetch } from '../../fetchers/sipd-ri';
import { sendProcess } from '../../utils/logger';
import { setConfig } from '../config';

type SipdRiProfile = {
	id_user: number;
	nama_user: string;
	id_skpd: number;
	nama_skpd: string;
	id_daerah: number;
	id_level: number;
	tahun: number;
	username: string;
};

export const loginSipdRi = async (payload: LoginSipdPayload): Promise<SipdRiProfile> => {
	sendProcess.start(payload, 'loginSipdRi');

	const data = await sipdRiFetch.post({
		route: 'login',
		tahun: payload.tahun,
		username: payload.username,
		password: payload.password,
		id_daerah: payload.id_daerah,
		authorization: false
	});

	if (!data?.token) {
		throw new Error('Login SIPD-RI gagal: Token tidak ditemukan dalam response server');
	}

	const token = data.token;

	await setConfig('sipd_ri_token', token);
	await setConfig('id_daerah', (payload.id_daerah || '').toString());

	let idUser = 0;
	let idLevel = 0;
	let namaUser = payload.username || '';
	let idSkpd = 0;
	let idDaerah = payload.id_daerah || 0;
	let namaSkpd = '';

	const tokenParts = token.split('.');
	const payloadStr = Buffer.from(tokenParts[1], 'base64').toString('utf8');
	const jwtPayload: {
		exp: number;
		hashed: boolean;
		id_daerah: number;
		id_level: number;
		id_user: number;
	} = JSON.parse(payloadStr);

	if (jwtPayload.id_user) {
		idUser = Number(jwtPayload.id_user);
		await setConfig('sipd_ri_id_user', idUser.toString());
	}
	if (jwtPayload.id_level) {
		idLevel = Number(jwtPayload.id_level);
		await setConfig('sipd_ri_id_level', idLevel.toString());
	}
	if (jwtPayload.id_daerah) {
		idDaerah = Number(jwtPayload.id_daerah);
		await setConfig('id_daerah', idDaerah.toString());
	}

	const userData = await sipdRiFetch.get({
		route: 'getUserByToken',
		authorization: 'bearer',
		id_daerah: idDaerah,
		id_level: idLevel,
		id_user: idUser,
		tahun: payload.tahun,
		maxRetry: 5
	});
	const { skpdList, unit, skpd } = userData;
	namaUser = userData.firstname;
	const id_skpd = skpd && skpdList ? parseInt(skpdList.split('|')[0], 10) : 0;
	const id_unit = unit || 0;
	const id_sub_skpd = unit || 0;
	idSkpd = id_unit || id_skpd || id_sub_skpd;

	const skpdData = await sipdRiFetch.get({
		route: 'viewSkpd',
		tahun: payload.tahun || 0,
		id_skpd: idSkpd,
		id_daerah: payload.id_daerah || 0
	});
	const item = skpdData.data[0];
	if (item?.nama_skpd) {
		namaSkpd = item.nama_skpd;
	}

	const profileObj: SipdRiProfile = {
		id_user: idUser,
		nama_user: namaUser,
		id_skpd: idSkpd,
		nama_skpd: namaSkpd,
		// nama_sub_skpd: item.nama_skpd,
		id_daerah: Number(payload.id_daerah),
		id_level: idLevel,
		tahun: Number(payload.tahun),
		username: payload.username || ''
	};

	await setConfig('sipd_ri_profile', JSON.stringify(profileObj));
	sendProcess.success(`Login ${namaUser} (${namaSkpd})`, 'loginSipdRi');

	return profileObj;
};
