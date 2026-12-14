import { getConfig } from '@electron/services/config';
import { getAppConfig } from '@shared/utils/app-config';

import { fetchWithRetry } from '../base-fetcher';
import {
	listSipdGetUrls,
	listSipdPostUrls,
	type Payload,
	type PayloadGet,
	type PayloadResponseGetSipd,
	type PayloadResponsePostSipd,
	type UrlGetKeys,
	type UrlPostKeys
} from './urls';
import { generateApiKey } from './utils';

const postToSipd = async <T extends UrlPostKeys>(
	params: Payload<T> & {
		tahun: number;
		route: T;
		maxRetry?: number;
		authorization?: 'apiKey' | 'bearer' | false;
		timeout?: number;
	}
): Promise<PayloadResponsePostSipd[T]['response']> => {
	const routeConfig = listSipdPostUrls[params.route];
	const { defaultPayload = {}, urlParamKeys = [], url: rawEndpoint, formFields } = routeConfig;
	const { maxRetry = 4, authorization = 'apiKey', tahun, timeout = 30_000 } = params;

	let endpoint = rawEndpoint;
	const formData = new FormData();
	const payload: Partial<Payload<T>> = {};

	const resolveFieldValue = (key: keyof Payload<T>): string | undefined => {
		const rawValue = params[key] ?? defaultPayload[key as keyof typeof defaultPayload];
		if (rawValue === undefined || rawValue === null) return undefined;

		payload[key] = rawValue as Payload<T>[typeof key];

		return typeof rawValue === 'object' ? JSON.stringify(rawValue) : String(rawValue);
	};

	if (urlParamKeys.length > 0) {
		const pathSegments = urlParamKeys
			.map((key) => resolveFieldValue(key))
			.filter((val): val is string => val !== undefined);

		if (pathSegments.length > 0) {
			endpoint = `${endpoint}/${pathSegments.join('/')}`;
		}
	}

	const fieldsToProcess: Array<keyof Payload<T>> = formFields
		? (Object.keys(formFields) as Array<keyof Payload<T>>).filter(
				(key) => (formFields as Record<keyof Payload<T>, boolean>)[key]
			)
		: [];

	const uniqueFormFields = Array.from(new Set(fieldsToProcess));
	uniqueFormFields.forEach((key) => {
		const value = resolveFieldValue(key);
		if (value !== undefined) {
			formData.append(String(key), value);
		}
	});

	const getOptions = async () => {
		const headers: Record<string, string> = {
			'User-Agent': getAppConfig().user_agent
			// 'Content-Type': 'multipart/form-data'
		};

		if (authorization) {
			const tokenRes = await getConfig('sipd_ri_token');
			const token = tokenRes?.value;
			if (!token) throw new Error('Token SIPD RI tidak ditemukan');

			headers['X-Access-Token'] = token;

			const idUserRes = await getConfig('sipd_ri_id_user');
			const idUser = Number(idUserRes?.value || 0);
			const idLevelRes = await getConfig('sipd_ri_id_level');
			const idLevel = Number(idLevelRes?.value || 0);
			const idDaerah = getAppConfig().id_daerah;

			headers['X-Api-Key'] = generateApiKey({ id_user: idUser, id_level: idLevel, tahun });

			if (authorization === 'bearer') {
				headers.Authorization = `Bearer ${token}|${idDaerah}|${idUser}`;
			}
		}

		return {
			method: 'POST',
			headers,
			body: formData,
			credentials: 'omit',
			maxRetries: maxRetry,
			timeout
		} as const;
	};

	const url = new URL(endpoint, getAppConfig().sipd_ri_base_url);

	const res = await fetchWithRetry(url.href, getOptions).catch((e: Error) => {
		console.error('[FETCHER SIPD RI]', { message: e.message, params });
		throw e;
	});

	return res as PayloadResponsePostSipd[T]['response'];
};

const getFromSipd = async <T extends UrlGetKeys>(
	params: PayloadGet<T> & {
		tahun: number;
		route: T;
		maxRetry?: number;
		authorization?: 'apiKey' | 'bearer' | false;
	}
): Promise<PayloadResponseGetSipd[T]['response']> => {
	const { route, maxRetry = 0, authorization = 'apiKey', tahun } = params;
	const routeConfig = listSipdGetUrls[route];
	const defaultPayload = routeConfig.defaultPayload;
	const parameterKeys = routeConfig.urlParamKeys || [];
	let routeUrl = routeConfig.url;
	for (const key of parameterKeys) {
		const value = params[key] !== undefined ? params[key] : defaultPayload[key];
		routeUrl += `/${value}`;
	}

	const getOptions = async () => {
		const headers: Record<string, string> = {
			'User-Agent': getAppConfig().user_agent,
			'Content-Type': 'application/json'
		};

		if (authorization) {
			const tokenRes = await getConfig('sipd_ri_token');
			const token = tokenRes?.value;
			if (!token) throw new Error('Token SIPD RI tidak ditemukan');

			headers['X-Access-Token'] = token;

			const idUserRes = await getConfig('sipd_ri_id_user');
			const idUser = Number(idUserRes?.value || 0);
			const idLevelRes = await getConfig('sipd_ri_id_level');
			const idLevel = Number(idLevelRes?.value || 0);
			const idDaerah = getAppConfig().id_daerah;

			headers['X-Api-Key'] = generateApiKey({ id_user: idUser, id_level: idLevel, tahun });

			if (authorization === 'bearer') {
				headers.Authorization = `Bearer ${token}|${idDaerah}|${idUser}`;
			}
		}

		return { method: 'GET', headers, maxRetries: maxRetry } as const;
	};

	const url = new URL(routeUrl, getAppConfig().sipd_ri_base_url);
	const res = await fetchWithRetry(url.href, getOptions);
	return res as PayloadResponseGetSipd[T]['response'];
};

export const sipdRiFetch = { post: postToSipd, get: getFromSipd };
