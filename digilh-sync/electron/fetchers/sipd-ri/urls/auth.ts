import type {
	LoginSipdPayload,
	LoginSipdResponse,
	UserByTokenSipd,
	UserByTokenSipdPayload
} from '@shared/types/sipd-perencanaan/auth';
import { getAppConfig } from '@shared/utils/app-config';

import type { TypeGetSipdUrls, TypePostSipdUrls } from './types';

const { id_daerah } = getAppConfig();
export type TypesGet = {
	getUserByToken: { payload: UserByTokenSipdPayload; response: UserByTokenSipd };
};

export type TypesPost = { login: { payload: LoginSipdPayload; response: LoginSipdResponse } };

export const getUrls: TypeGetSipdUrls<TypesGet> = {
	getUserByToken: {
		url: '/api/master/user/getuserbytoken',
		defaultPayload: {}
		// urlParamKeys: ['id_daerah']
	}
};

export const postUrls: TypePostSipdUrls<TypesPost> = {
	login: {
		url: '/api/auth/auth/login',
		formFields: { username: true, id_daerah: true, password: true, tahun: true },
		defaultPayload: { id_daerah }
	}
};
