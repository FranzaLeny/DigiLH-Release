export type RateLimitErrorLike = {
	status?: number;
	code?: string;
	errorCode?: string;
	error?: string;
	message?: string;
	retryAfter?: number | string;
	retryAt?: string;
};

export type RateLimitParseInput = {
	response?: Response | null;
	error?: RateLimitErrorLike | null;
	fallbackSeconds?: number;
};

const parsePositiveSeconds = (value: unknown): number | null => {
	if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
		return Math.max(1, Math.ceil(value));
	}
	if (typeof value === 'string') {
		const trimmed = value.trim();
		if (!trimmed) return null;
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
	return null;
};

export const isRateLimitError = ({ response, error }: RateLimitParseInput): boolean => {
	if (response?.status === 429 || error?.status === 429) {
		return true;
	}
	const rawCode = error?.code ?? error?.errorCode ?? error?.error ?? '';
	return rawCode.trim().toUpperCase() === 'TOO_MANY_REQUESTS';
};

export const parseRetryAfterSeconds = ({
	response,
	error,
	fallbackSeconds = 60
}: RateLimitParseInput): number => {
	const bodyRetryAfter = parsePositiveSeconds(error?.retryAfter);
	if (bodyRetryAfter !== null) return bodyRetryAfter;

	const retryAfterHeader = parsePositiveSeconds(response?.headers.get('Retry-After'));
	if (retryAfterHeader !== null) return retryAfterHeader;

	const xRetryAfterHeader = parsePositiveSeconds(response?.headers.get('X-Retry-After'));
	if (xRetryAfterHeader !== null) return xRetryAfterHeader;

	const resetHeader = parsePositiveSeconds(response?.headers.get('RateLimit-Reset'));
	if (resetHeader !== null) return resetHeader;

	if (typeof error?.retryAt === 'string') {
		const targetMs = Date.parse(error.retryAt);
		if (!Number.isNaN(targetMs)) {
			const deltaSeconds = Math.ceil((targetMs - Date.now()) / 1000);
			if (deltaSeconds > 0) return deltaSeconds;
		}
	}

	return Math.max(1, Math.ceil(fallbackSeconds));
};

export const formatCountdownMmSs = (totalSeconds: number): string => {
	const safeSeconds = Math.max(0, Math.ceil(totalSeconds));
	const hours = Math.floor(safeSeconds / 3600);
	const minutes = Math.floor((safeSeconds % 3600) / 60);
	const seconds = safeSeconds % 60;
	const mm = String(minutes).padStart(2, '0');
	const ss = String(seconds).padStart(2, '0');
	if (hours > 0) {
		return `${String(hours).padStart(2, '0')}:${mm}:${ss}`;
	}
	return `${mm}:${ss}`;
};

export const formatEstimatedEndTime = (targetMs: number): string => {
	return new Intl.DateTimeFormat('id-ID', {
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
		hour12: false
	}).format(new Date(targetMs));
};
