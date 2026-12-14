import type { AuthRateLimitErrorMetadata } from '@shared/types/api/auth';

export type ApiAuthError = Error & AuthRateLimitErrorMetadata;

export const createApiAuthError = (
	message: string,
	metadata?: AuthRateLimitErrorMetadata
): ApiAuthError => {
	const error = new Error(message) as ApiAuthError;
	error.name = 'ApiAuthError';
	if (metadata?.status !== undefined) error.status = metadata.status;
	if (metadata?.errorCode !== undefined) error.errorCode = metadata.errorCode;
	if (metadata?.retryAfter !== undefined) error.retryAfter = metadata.retryAfter;
	if (metadata?.retryAt !== undefined) error.retryAt = metadata.retryAt;
	return error;
};

export const isRateLimitError = (error: unknown): error is AuthRateLimitErrorMetadata => {
	if (!error || typeof error !== 'object') return false;
	const candidate = error as AuthRateLimitErrorMetadata;
	if (candidate.status === 429) return true;
	return (candidate.errorCode ?? '').trim().toUpperCase() === 'TOO_MANY_REQUESTS';
};

export const parseRetryAfterSeconds = (error: unknown, fallbackSeconds = 60): number => {
	if (error && typeof error === 'object') {
		const candidate = error as AuthRateLimitErrorMetadata;
		if (
			typeof candidate.retryAfter === 'number' &&
			Number.isFinite(candidate.retryAfter) &&
			candidate.retryAfter > 0
		) {
			return Math.max(1, Math.ceil(candidate.retryAfter));
		}
		if (typeof candidate.retryAt === 'string') {
			const parsedMs = Date.parse(candidate.retryAt);
			if (!Number.isNaN(parsedMs)) {
				const deltaSeconds = Math.ceil((parsedMs - Date.now()) / 1000);
				if (deltaSeconds > 0) return deltaSeconds;
			}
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
