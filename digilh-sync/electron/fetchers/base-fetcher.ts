import { sendProcess } from '@electron/utils/logger';
import { net } from 'electron';

export type FetchErrorData = { status: number; fetchError: Record<string, unknown> };

export const createFetchError = (
	status: number,
	message: string | Record<string, unknown>
): Error & FetchErrorData => {
	let errorMessage = `${status}`;
	if (typeof message === 'string') {
		errorMessage += `:${message}`;
	} else if (typeof message?.message === 'string') {
		errorMessage += `:${message.message}`;
	} else {
		errorMessage += `:${JSON.stringify(message)}`;
	}
	//
	const error = new Error(errorMessage) as Error & FetchErrorData;
	error.name = 'FetchError';
	error.status = status;
	error.fetchError = typeof message === 'string' ? { message } : message;
	return error;
};

export const isFetchError = (error: unknown): error is Error & FetchErrorData => {
	return error instanceof Error && error.name === 'FetchError';
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export type FetchOptions = RequestInit & { timeout?: number; maxRetries?: number };

export const fetchWithRetry = async (
	url: string,
	options: FetchOptions | (() => Promise<FetchOptions> | FetchOptions)
): Promise<unknown> => {
	sendProcess.start(url, 'FETCH');
	const start = performance.now();

	let maxRetries = 3;
	let method = 'GET';
	let timeout = 10000;

	if (typeof options !== 'function') {
		maxRetries = options.maxRetries ?? 3;
		method = options.method || 'GET';
		timeout = options.timeout ?? 10000;
	}
	let errRes = new Error('Max retries exceeded');
	for (let attempt = 0; attempt <= maxRetries; attempt++) {
		try {
			let currentOptions: FetchOptions;
			if (typeof options === 'function') {
				currentOptions = await options();
				if (attempt === 0) {
					maxRetries = currentOptions.maxRetries ?? 3;
					method = currentOptions.method || 'GET';
					timeout = currentOptions.timeout ?? 10000;
				}
			} else {
				currentOptions = options;
			}

			const { timeout: optTimeout = timeout, maxRetries: _, ...fetchOptions } = currentOptions;
			const opt = {
				method: currentOptions.method || 'GET',
				signal: AbortSignal.timeout(optTimeout * (attempt + 1)),
				...fetchOptions
			};

			const response = await net.fetch(url, opt);
			const duration = performance.now() - start;
			// if (response.status === 401) {
			// 	throw createFetchError(401, 'Unauthorized');
			// }
			if (duration > 1000) {
				const message = `${response.status}:${opt.method}:${url} - ${(duration / 1000).toFixed(3)} detik`;
				console.info(message, opt.method);
				sendProcess.info(message, opt.method);
			}
			if (response.status === 429) {
				const remain = response.headers.get('x-ratelimit-remaining');
				const resset = response.headers.get('x-ratelimit-reset');
				const retryAfter = response.headers.get('Retry-After');
				const retry = parseInt(retryAfter || resset || '5', 10);
				sendProcess.error(
					`Rate limited (429). Remaining :${remain} Reset :${resset} Retry-After:${retryAfter} Retrying after ${retry}s...`,
					'fetchWithRetry'
				);
				await sleep(retry * 1000);
				if (attempt < maxRetries) {
					continue;
				}
				throw createFetchError(
					429,
					`Rate limited (429) after ${maxRetries + 1} attempts. Remaining: ${remain}, Reset: ${resset}`
				);
			}

			if (!response.ok) {
				const contentType = response.headers.get('content-type');
				let message: string | Record<string, unknown> =
					`HTTP ${response.status}: ${response.statusText}`;
				if (contentType?.includes('application/json')) {
					try {
						const data = await response.json();
						message = data;
					} catch {}
				}
				throw createFetchError(response.status, message);
			}

			const data = await response.json();
			return data;
			//
			// biome-ignore lint/suspicious/noExplicitAny: <any>
		} catch (error: any) {
			const stausError = (error as FetchErrorData).status;

			if (attempt === maxRetries || stausError === 401 || error?.fetchError?.status === false) {
				const duration = performance.now() - start;
				const newError = { method, url, duration: duration / 1000 };
				const kategori = `${method}:${url}`;
				console.error(kategori, newError);
				sendProcess.error(error, kategori);
				errRes = error;
				break;
			}
			await sleep(2000 * (attempt + 1));
		}
	}

	throw errRes;
};
