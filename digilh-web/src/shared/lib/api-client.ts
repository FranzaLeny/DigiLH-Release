export type FetcherConfig = Omit<RequestInit, 'headers' | 'body'> & {
	baseURL?: string;
	params?: Record<
		string,
		string | number | boolean | Array<string | number | boolean> | null | undefined
	>;
	headers?: Record<string, string>;
};

export class FetcherError extends Error {
	public status: number;
	public userMessage: string;
	public errorCode: string;
	public formErrors?: string[];
	public fieldErrors?: Record<string, string[]>;

	constructor(
		message: string,
		data: {
			statusCode: number;
			message: string;
			errorCode: string;
			formErrors?: string[];
			fieldErrors?: Record<string, string[]>;
		}
	) {
		super(message);
		this.name = 'FetcherError';
		this.status = data.statusCode;
		this.userMessage = data.message;
		this.errorCode = data.errorCode;
		this.formErrors = data.formErrors;
		this.fieldErrors = data.fieldErrors;
		if (Error.captureStackTrace) {
			Error.captureStackTrace(this, this.constructor);
		}
		Object.setPrototypeOf(this, FetcherError.prototype);
	}
}
export const getApiUrl = (url: string, base?: string) => {
	let apiUrl: URL;
	let baseURL = base || process.env.NEXT_PUBLIC_API_BASE_URL || '';
	if (process.env.NEXT_API_SSR_BASE_URL) {
		baseURL = process.env.NEXT_API_SSR_BASE_URL;
	}

	if (typeof window !== 'undefined' && !baseURL) {
		const clientUrl = new URL(window.location.origin);
		const API_PORT = process.env.NEXT_PUBLIC_API_PORT;
		if (API_PORT) {
			clientUrl.port = API_PORT;
		}
		baseURL = clientUrl.toString();
	}

	const newBase = new URL(baseURL);

	const basePath = newBase.pathname.replace(/\/+$/, ''); // cth: '/api/' -> '/api'
	const cleanPath = url.replace(/^\/+/, ''); // cth: '/users' -> 'users'
	if (basePath) {
		// Jika baseURL memiliki sub-path lain (misal: '/v1'), gabungkan dengan cleanPath
		apiUrl = new URL(`${newBase.origin}${basePath}/${cleanPath}`);
	} else {
		// Jika baseURL berada di root domain (tanpa sub-path), gabungkan langsung ke origin
		apiUrl = new URL(`${newBase.origin}/${cleanPath}`);
	}
	return apiUrl;
};

export const buildUrl = (url: string, config?: FetcherConfig): URL => {
	const isAbsolute = url.startsWith('http://') || url.startsWith('https://');
	let newUrl: URL;

	// 1. Jika URL sudah absolut (eksternal/lengkap), gunakan langsung tanpa baseURL
	if (isAbsolute) {
		newUrl = new URL(url);
	} else {
		newUrl = getApiUrl(url, config?.baseURL);
	}

	if (config?.params) {
		for (const [key, value] of Object.entries(config.params)) {
			if (value !== undefined && value !== null) {
				if (Array.isArray(value)) {
					value.forEach((v) => newUrl.searchParams.append(key, String(v)));
				} else {
					newUrl.searchParams.append(key, String(value));
				}
			}
		}
	}
	return newUrl;
};

const methodMap: Record<string, string> = {
	DELETE: 'menghapus',
	POST: 'menambahkan',
	PUT: 'memperbarui',
	PATCH: 'memperbarui'
};

const isInternalRequestUrl = (url: string, targetUrl: URL, baseURL?: string) => {
	const isAbsolute = url.startsWith('http://') || url.startsWith('https://');
	if (!isAbsolute) return true;
	const internalOrigin = getApiUrl('/', baseURL).origin;
	if (targetUrl.origin === internalOrigin) return true;
	if (typeof window !== 'undefined' && targetUrl.origin === window.location.origin) return true;
	return false;
};

const request = async <T>(
	url: string,
	config: FetcherConfig & { method: string; body?: unknown }
): Promise<T> => {
	const fullUrl = await buildUrl(url, config);
	const { headers, ...restConfig } = config;
	const isFormData = typeof FormData !== 'undefined' && config.body instanceof FormData;
	const requestHeaders = new Headers(headers);

	if (!requestHeaders.has('Accept')) {
		requestHeaders.set('Accept', 'application/json');
	}

	if (!isFormData && !requestHeaders.has('Content-Type')) {
		requestHeaders.set('Content-Type', 'application/json');
	}

	const contentType = requestHeaders.get('Content-Type') || '';
	const isJson = contentType.includes('application/json');

	let body: BodyInit | null | undefined;
	if (isFormData) {
		body = config.body as FormData;
	} else if (isJson && config.body !== undefined && config.body !== null) {
		body = typeof config.body === 'string' ? config.body : JSON.stringify(config.body);
	} else {
		body = config.body as BodyInit | null | undefined;
	}

	const defaultCredentials: RequestCredentials = (await isInternalRequestUrl(
		url,
		fullUrl,
		config.baseURL
	))
		? 'include'
		: 'same-origin';

	const response = await fetch(fullUrl, {
		credentials: defaultCredentials,
		...restConfig,
		headers: requestHeaders,
		body
	});
	const title = methodMap[restConfig?.method ?? ''] ?? 'memuat';
	if (!response.ok) {
		const errorData = await response.json().catch(() => ({}));
		throw new FetcherError(`API Error: ${response.statusText}`, {
			message: `Terjadi kesalahan saat ${title} data`,
			errorCode: response.statusText,
			statusCode: response.status,
			...errorData
		});
	}

	if (response.status === 204) {
		return { status: 204 } as T;
	}

	const rawText = await response.text();
	if (!rawText) {
		return undefined as T;
	}

	try {
		return JSON.parse(rawText) as T;
	} catch {
		throw new FetcherError('API Error: Invalid JSON response', {
			message: `Respons server tidak valid saat ${title} data`,
			errorCode: 'INVALID_JSON',
			statusCode: response.status
		});
	}
};

export const apiGet = <T>(url: string, config?: FetcherConfig) =>
	request<T>(url, { ...config, method: 'GET' });

export const apiPost = <T>(url: string, data?: unknown, config?: FetcherConfig) =>
	request<T>(url, { ...config, method: 'POST', body: data });

export const apiPut = <T>(url: string, data?: unknown, config?: FetcherConfig) =>
	request<T>(url, { ...config, method: 'PUT', body: data });

export const apiPatch = <T>(url: string, data?: unknown, config?: FetcherConfig) =>
	request<T>(url, { ...config, method: 'PATCH', body: data });

export const apiDelete = <T>(url: string, config?: FetcherConfig) =>
	request<T>(url, { ...config, method: 'DELETE' });

type ErrorResponse = {
	description: string;
	errorCode?: string;
	formErrors?: string[];
	fieldErrors?: Record<string, string[]>;
};

export const getResponseError = (e: unknown): ErrorResponse => {
	if (e instanceof FetcherError) {
		return {
			description: e.userMessage,
			errorCode: e.errorCode,
			formErrors: e.formErrors,
			fieldErrors: e.fieldErrors
		};
	} else {
		return { description: '' };
	}
};

type GetFieldErrorsReturn<T extends string> = {
	fieldErrors: Array<{ key: T; message: string }>;
	description: string;
};

export const getFieldErrors = <T extends string>(
	error: unknown,
	fields: T[]
): GetFieldErrorsReturn<T> => {
	const errorResp = getResponseError(error);
	const errorMap = new Map<T, { key: T; message: string }>();
	fields.forEach((field) => {
		if (errorResp.fieldErrors?.[field]) {
			errorMap.set(field, { key: field, message: errorResp.fieldErrors[field]?.join(', ') });
		}
	});
	return { fieldErrors: Array.from(errorMap.values()), description: errorResp.description };
};
