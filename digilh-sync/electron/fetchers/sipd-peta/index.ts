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
import { getPetaHeaders, PETA_BASE_URL } from './utils';

const postToSipdPeta = async <T extends UrlPostKeys>(
	params: Payload<T> & { tahun: number; route: T; maxRetry?: number; authorization?: boolean }
): Promise<PayloadResponsePostSipd[T]['response']> => {
	const { route, maxRetry, tahun, authorization = true } = params;
	const routeConfig = listSipdPostUrls[route];
	const { defaultPayload = {} as Payload<T>, urlParamKeys = [], url: rawEndpoint } = routeConfig;

	let endpoint = rawEndpoint;
	if (urlParamKeys.length > 0) {
		const pathSegments = urlParamKeys
			.map((key) => {
				const val = params[key] ?? defaultPayload[key];
				return val !== undefined && val !== null ? String(val) : undefined;
			})
			.filter((val): val is string => val !== undefined);

		if (pathSegments.length > 0) {
			endpoint = `${endpoint}/${pathSegments.join('/')}`;
		}
	}

	const getOptions = async () => {
		const headers = await getPetaHeaders(tahun, authorization);
		headers['Content-Type'] = 'application/json';

		return { method: 'POST', headers, body: JSON.stringify(params), maxRetries: maxRetry } as const;
	};

	const url = new URL(endpoint, PETA_BASE_URL);
	const res = await fetchWithRetry(url.href, getOptions);

	return res as PayloadResponsePostSipd[T]['response'];
};

const getFromSipdPeta = async <T extends UrlGetKeys>(
	params: PayloadGet<T> & {
		tahun: number;
		route: T;
		maxRetry?: number;
		authorization?: boolean;
		timeout?: number;
	}
): Promise<PayloadResponseGetSipd[T]['response']> => {
	const { route, maxRetry, tahun, authorization = true, timeout } = params;
	const routeConfig = listSipdGetUrls[route];
	const defaultPayload = routeConfig.defaultPayload || ({} as PayloadGet<T>);
	const parameterKeys = routeConfig.urlParamKeys || [];
	const queryKeys = routeConfig.queryParamsKeys || [];

	let routeUrl = routeConfig.url;
	for (const key of parameterKeys) {
		const value = params[key] !== undefined ? params[key] : defaultPayload[key];
		if (value !== undefined && value !== null) {
			routeUrl += `/${value}`;
		}
	}

	const searchParams = new URLSearchParams();
	for (const key of queryKeys) {
		const value = params[key] !== undefined ? params[key] : defaultPayload[key];
		if (value !== undefined && value !== null) {
			searchParams.append(String(key), String(value));
		}
	}

	const queryString = searchParams.toString();
	if (queryString) {
		routeUrl += routeUrl.includes('?') ? `&${queryString}` : `?${queryString}`;
	}

	const getOptions = async () => {
		const headers = await getPetaHeaders(tahun, authorization);

		return { method: 'GET', headers, maxRetries: maxRetry, timeout } as const;
	};

	const url = new URL(routeUrl, PETA_BASE_URL);

	const res = await fetchWithRetry(url.href, getOptions);
	return res as PayloadResponseGetSipd[T]['response'];
};

export const sipdPetaFetch = { post: postToSipdPeta, get: getFromSipdPeta };
