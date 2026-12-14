import type { Context } from 'hono';
import { rateLimiter } from 'hono-rate-limiter';

import { isTestEnv } from '@core/utils/env';

export const getRateLimit = (c: Context) => {
	if (isTestEnv()) return 1000;
	const path = c.req.path;
	const method = c.req.method;

	const publicSubmissionRoutes = ['/layanan/pengaduan'];
	if (method === 'POST' && publicSubmissionRoutes.some((route) => path.startsWith(route))) {
		return 5;
	}

	if (path.includes('/docs')) {
		return 100;
	}
	if (path.includes('/sipd-sync')) {
		return 4000;
	}

	return 120;
};

export const getRateLimitKey = (c: Context) => {
	const forwarded = c.req.header('x-forwarded-for');
	const ip =
		(forwarded ? forwarded.split(',')[0].trim() : null) ??
		c.req.header('x-real-ip') ??
		c.req.header('cf-connecting-ip') ??
		'anon';
	const path = c.req.path;
	return `${ip}-${path}`;
};

export const parseRetryAfterSeconds = (
	value: string | number | null | undefined,
	fallbackSeconds = 60
): number => {
	if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
		return Math.max(1, Math.ceil(value));
	}
	if (typeof value === 'string') {
		const trimmed = value.trim();
		const numeric = Number(trimmed);
		if (Number.isFinite(numeric) && numeric > 0) {
			return Math.max(1, Math.ceil(numeric));
		}
		const dateMs = Date.parse(trimmed);
		if (!Number.isNaN(dateMs)) {
			const deltaSeconds = Math.ceil((dateMs - Date.now()) / 1000);
			return Math.max(1, deltaSeconds);
		}
	}
	return Math.max(1, Math.ceil(fallbackSeconds));
};

export const formatRateLimitDurationId = (seconds: number): string => {
	const safeSeconds = Math.max(1, Math.ceil(seconds));
	if (safeSeconds < 60) {
		return `${safeSeconds} detik`;
	}
	const totalMinutes = Math.floor(safeSeconds / 60);
	const remainingSeconds = safeSeconds % 60;
	if (totalMinutes < 60) {
		return remainingSeconds > 0
			? `${totalMinutes} menit ${remainingSeconds} detik`
			: `${totalMinutes} menit`;
	}
	const hours = Math.floor(totalMinutes / 60);
	const remainingMinutes = totalMinutes % 60;
	return remainingMinutes > 0 ? `${hours} jam ${remainingMinutes} menit` : `${hours} jam`;
};

export interface RateLimitErrorPayload {
	error: 'TOO_MANY_REQUESTS';
	errorCode: 'TOO_MANY_REQUESTS';
	code: 'TOO_MANY_REQUESTS';
	message: string;
	retryAfter: number;
	retryAt: string;
	[key: string]: unknown;
}

export const buildRateLimitPayload = (
	retryAfterSeconds: number,
	scope: 'login' | 'default' = 'default'
): RateLimitErrorPayload => {
	const retryAfter = Math.max(1, Math.ceil(retryAfterSeconds));
	const retryAt = new Date(Date.now() + retryAfter * 1000).toISOString();
	const durationText = formatRateLimitDurationId(retryAfter);
	const message =
		scope === 'login'
			? `Terlalu banyak percobaan login. Silakan coba lagi dalam ${durationText}.`
			: `Terlalu banyak permintaan. Silakan coba lagi dalam ${durationText}.`;

	return {
		error: 'TOO_MANY_REQUESTS',
		errorCode: 'TOO_MANY_REQUESTS',
		code: 'TOO_MANY_REQUESTS',
		message,
		retryAfter,
		retryAt
	};
};

export const getRateLimitMessage = (c?: Context): RateLimitErrorPayload => {
	const info = c?.get('rateLimit') as { resetTime?: Date } | undefined;
	let retryAfterSeconds: number | undefined;
	if (info?.resetTime instanceof Date) {
		retryAfterSeconds = Math.ceil((info.resetTime.getTime() - Date.now()) / 1000);
	} else {
		retryAfterSeconds = parseRetryAfterSeconds(c?.res.headers.get('Retry-After'), 60);
	}

	const scope = c?.req.path.includes('/auth/sign-in/') ? 'login' : 'default';
	const payload = buildRateLimitPayload(retryAfterSeconds, scope);
	c?.header('Retry-After', String(payload.retryAfter));
	c?.header('X-Retry-After', String(payload.retryAfter));
	return payload;
};

export const globalRateLimiter = rateLimiter({
	windowMs: 60_000,
	limit: getRateLimit,
	keyGenerator: getRateLimitKey,
	standardHeaders: true,
	message: getRateLimitMessage
});
