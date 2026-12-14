import { getAppConfig } from '@shared/utils/app-config';
import { net } from 'electron';

import { getConfig, setConfig } from '../../services/config';
import { sendProcess } from '../../utils/logger';
import {
	listApiGetUrls,
	listApiPostUrls,
	listApiSyncUrls,
	type Payload,
	type PayloadGet,
	type PayloadResponseGetApi,
	type PayloadResponsePostApi,
	type PayloadResponseSyncApi,
	type PayloadSync,
	type UrlGetKeys,
	type UrlPostKeys,
	type UrlSyncKeys
} from './urls';

export type FetchErrorData = {
	status: number;
	errorCode?: string;
	retryAfter?: number;
	retryAt?: string;
};

export const createFetchError = (
	status: number,
	message: string,
	meta?: Omit<FetchErrorData, 'status'>
): Error & FetchErrorData => {
	const error = new Error(message) as Error & FetchErrorData;
	error.name = 'FetchError';
	error.status = status;
	if (meta?.errorCode !== undefined) error.errorCode = meta.errorCode;
	if (meta?.retryAfter !== undefined) error.retryAfter = meta.retryAfter;
	if (meta?.retryAt !== undefined) error.retryAt = meta.retryAt;
	return error;
};

export const isApiFetchError = (error: unknown): error is Error & FetchErrorData => {
	return (
		error instanceof Error &&
		error.name === 'FetchError' &&
		'status' in error &&
		typeof (error as { status?: unknown }).status === 'number'
	);
};

const parsePositiveSeconds = (value: unknown): number | undefined => {
	if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
		return Math.max(1, Math.ceil(value));
	}
	if (typeof value === 'string') {
		const trimmed = value.trim();
		if (!trimmed) return undefined;
		const numeric = Number(trimmed);
		if (Number.isFinite(numeric) && numeric > 0) {
			return Math.max(1, Math.ceil(numeric));
		}
		const dateMs = Date.parse(trimmed);
		if (!Number.isNaN(dateMs)) {
			const deltaSeconds = Math.ceil((dateMs - Date.now()) / 1000);
			return deltaSeconds > 0 ? deltaSeconds : 1;
		}
	}
	return undefined;
};

const parseApiErrorResponse = async (response: Response): Promise<Error & FetchErrorData> => {
	const contentType = response.headers.get('content-type');
	let message = `HTTP ${response.status}: ${response.statusText}`;
	let errorCode: string | undefined;
	let retryAfter: number | undefined;
	let retryAt: string | undefined;

	if (contentType?.includes('application/json')) {
		try {
			const data: unknown = await response.json();
			if (data && typeof data === 'object') {
				const record = data as Record<string, unknown>;
				if (typeof record.message === 'string' && record.message.trim()) {
					message = record.message;
				} else {
					message = JSON.stringify(data, null, 2);
				}
				const rawCode = record.code ?? record.errorCode ?? record.error;
				if (typeof rawCode === 'string' && rawCode.trim()) {
					errorCode = rawCode.trim();
				}
				retryAfter = parsePositiveSeconds(record.retryAfter);
				if (typeof record.retryAt === 'string' && record.retryAt.trim()) {
					retryAt = record.retryAt.trim();
				}
			}
		} catch {
			// Gunakan fallback status HTTP bila body JSON gagal di-parse
		}
	} else {
		try {
			message = await response.text();
		} catch {
			// Gunakan fallback status HTTP bila body text gagal dibaca
		}
	}

	if (retryAfter === undefined) {
		retryAfter =
			parsePositiveSeconds(response.headers.get('Retry-After')) ??
			parsePositiveSeconds(response.headers.get('X-Retry-After')) ??
			parsePositiveSeconds(response.headers.get('RateLimit-Reset'));
	}

	if (retryAfter === undefined && retryAt) {
		retryAfter = parsePositiveSeconds(retryAt);
	}

	if (response.status === 429 && retryAfter === undefined) {
		retryAfter = 60;
	}

	return createFetchError(response.status, message, {
		errorCode: errorCode ?? (response.status === 429 ? 'TOO_MANY_REQUESTS' : undefined),
		retryAfter,
		retryAt
	});
};

type PostParams<T extends UrlPostKeys> = (Payload<T> extends Record<string, never> | undefined
	? { route: T; payload?: Payload<T> }
	: { route: T; payload: Payload<T> }) & { maxRetry?: number };

type SyncParams<T extends UrlSyncKeys> = (PayloadSync<T> extends Record<string, never> | undefined
	? { route: T; payload?: PayloadSync<T> }
	: { route: T; payload: PayloadSync<T> }) & { maxRetry?: number };

type GetParams<T extends UrlGetKeys> = (PayloadGet<T> extends Record<string, never> | undefined
	? { route: T; payload?: PayloadGet<T> }
	: { route: T; payload: PayloadGet<T> }) & { maxRetry?: number };

const postToApi = async <T extends UrlPostKeys>(
	params: PostParams<T>
): Promise<PayloadResponsePostApi[T]['response']> => {
	const { route } = params;
	const payload = 'payload' in params ? params.payload : undefined;
	const routeConfig = listApiPostUrls[route];
	const { urlParamKeys = [], url: rawEndpoint } = routeConfig;

	let endpoint = rawEndpoint;
	if (urlParamKeys.length > 0 && payload) {
		const pathSegments = urlParamKeys
			.map((key) => {
				const val = (payload as Record<string, unknown>)[key as string];
				return val !== undefined && val !== null ? String(val) : undefined;
			})
			.filter((val): val is string => val !== undefined);

		if (pathSegments.length > 0) {
			endpoint = `${endpoint}/${pathSegments.join('/')}`;
		}
	}

	const baseUrl = getAppConfig().api_backend_url;
	const url = `${baseUrl}/${endpoint}`;

	const headers: Record<string, string> = { 'Content-Type': 'application/json' };

	const { value: savedCookies } = await getConfig('api_backend_cookies');
	if (savedCookies) {
		headers.Cookie = savedCookies;
	}

	const options: RequestInit = { method: 'POST', headers };
	if (payload) {
		options.body = JSON.stringify(payload);
	}

	sendProcess.start(url, 'POST');

	const response = await net.fetch(url, options);

	const { session_name, session_data_name } = getAppConfig();
	const responseCookies =
		savedCookies?.split(',')?.filter((c: string) => {
			return c.startsWith(session_name) || c.startsWith(session_data_name);
		}) || [];
	const rawSetCookie = response.headers.get('set-cookie');
	if (rawSetCookie) {
		rawSetCookie.split(',').forEach((c: string) => {
			const name = c.split('=')[0]?.trim();
			if (name === session_name || name === session_data_name) {
				const idx = responseCookies.findIndex((item) => item.startsWith(name));
				if (idx > -1) {
					responseCookies[idx] = c.trim();
				} else {
					responseCookies.push(c.trim());
				}
			}
		});
	}
	const newCookiesString = responseCookies.length > 0 ? responseCookies.join(', ') : '';
	if (newCookiesString) {
		await setConfig('api_backend_cookies', newCookiesString);
	}

	if (!response.ok) {
		const err = await parseApiErrorResponse(response);
		sendProcess.error(err, 'apiFetch.post');
		throw err;
	}

	const data = await response.json();
	return data as PayloadResponsePostApi[T]['response'];
};

const syncToApi = async <T extends UrlSyncKeys>(
	params: SyncParams<T>
): Promise<PayloadResponseSyncApi[T]['response']> => {
	const { route } = params;
	const payload = 'payload' in params ? params.payload : undefined;
	const routeConfig = listApiSyncUrls[route];
	const { urlParamKeys = [], url: rawEndpoint, method = 'PATCH' } = routeConfig;

	let endpoint = rawEndpoint;
	if (urlParamKeys.length > 0 && payload) {
		const pathSegments = urlParamKeys
			.map((key) => {
				const val = payload[key];
				return val !== undefined && val !== null ? String(val) : undefined;
			})
			.filter((val): val is string => val !== undefined);

		if (pathSegments.length > 0) {
			endpoint = `${endpoint}/${pathSegments.join('/')}`;
		}
	}

	const baseUrl = getAppConfig().api_backend_url;
	const url = `${baseUrl}/${endpoint}`;

	const headers: Record<string, string> = { 'Content-Type': 'application/json' };

	const { value: savedCookies } = await getConfig('api_backend_cookies');
	if (savedCookies) {
		headers.Cookie = savedCookies;
	}

	const options: RequestInit = { method, headers };
	if (payload) {
		options.body = JSON.stringify(payload);
	}

	sendProcess.start(url, method);

	const response = await net.fetch(url, options);

	const { session_name, session_data_name } = getAppConfig();
	const responseCookies =
		savedCookies?.split(',')?.filter((c: string) => {
			return c.startsWith(session_name) || c.startsWith(session_data_name);
		}) || [];
	const rawSetCookie = response.headers.get('set-cookie');
	if (rawSetCookie) {
		rawSetCookie.split(',').forEach((c: string) => {
			const name = c.split('=')[0]?.trim();
			if (name === session_name || name === session_data_name) {
				const idx = responseCookies.findIndex((item) => item.startsWith(name));
				if (idx > -1) {
					responseCookies[idx] = c.trim();
				} else {
					responseCookies.push(c.trim());
				}
			}
		});
	}
	const newCookiesString = responseCookies.length > 0 ? responseCookies.join(', ') : '';
	if (newCookiesString) {
		await setConfig('api_backend_cookies', newCookiesString);
	}

	if (!response.ok) {
		const err = await parseApiErrorResponse(response);
		sendProcess.error(err, 'apiFetch.sync');
		throw err;
	}

	const data = await response.json();
	return data as PayloadResponseSyncApi[T]['response'];
};

const getFromApi = async <T extends UrlGetKeys>(
	params: GetParams<T>
): Promise<PayloadResponseGetApi[T]['response']> => {
	const { route } = params;
	const payload = 'payload' in params ? params.payload : undefined;
	const routeConfig = listApiGetUrls[route];
	const parameterKeys = routeConfig.urlParamKeys || [];
	const queryKeys = routeConfig.queryParamsKeys || [];

	let routeUrl = routeConfig.url;
	if (payload) {
		for (const key of parameterKeys) {
			const value = (payload as Record<string, unknown>)[key as string];
			if (value !== undefined && value !== null) {
				routeUrl += `/${value}`;
			}
		}
	}

	const searchParams = new URLSearchParams();
	if (payload) {
		for (const key of queryKeys) {
			const value = (payload as Record<string, unknown>)[key as string];
			if (value !== undefined && value !== null) {
				searchParams.append(String(key), String(value));
			}
		}
	}

	const queryString = searchParams.toString();
	if (queryString) {
		routeUrl += routeUrl.includes('?') ? `&${queryString}` : `?${queryString}`;
	}

	const baseUrl = getAppConfig().api_backend_url;
	const url = `${baseUrl}/${routeUrl}`;

	const headers: Record<string, string> = { 'Content-Type': 'application/json' };

	const { value: savedCookies } = await getConfig('api_backend_cookies');
	if (savedCookies) {
		headers.Cookie = savedCookies;
	}

	const options: RequestInit = { method: 'GET', headers };

	sendProcess.start(url, 'GET');

	const response = await net.fetch(url, options);

	const { session_name, session_data_name } = getAppConfig();
	const responseCookies =
		savedCookies?.split(',')?.filter((c: string) => {
			return c.startsWith(session_name) || c.startsWith(session_data_name);
		}) || [];
	const rawSetCookie = response.headers.get('set-cookie');
	if (rawSetCookie) {
		rawSetCookie.split(',').forEach((c: string) => {
			const name = c.split('=')[0]?.trim();
			if (name === session_name || name === session_data_name) {
				const idx = responseCookies.findIndex((item) => item.startsWith(name));
				if (idx > -1) {
					responseCookies[idx] = c.trim();
				} else {
					responseCookies.push(c.trim());
				}
			}
		});
	}
	const newCookiesString = responseCookies.length > 0 ? responseCookies.join(', ') : '';
	if (newCookiesString) {
		await setConfig('api_backend_cookies', newCookiesString);
	}

	if (!response.ok) {
		const err = await parseApiErrorResponse(response);
		sendProcess.error(err, 'apiFetch.get');
		throw err;
	}

	const data = await response.json();
	return data as PayloadResponseGetApi[T]['response'];
};

export const apiFetch = { post: postToApi, get: getFromApi, sync: syncToApi };
