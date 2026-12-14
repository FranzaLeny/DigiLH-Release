import { cors } from 'hono/cors';

const trustedOrigins = (process.env.TRUSTED_ORIGINS?.split(',') ?? [])
	.map((v) => v.trim())
	.filter(Boolean);

const isAllowedOrigin = (origin: string): boolean => {
	if (trustedOrigins.includes(origin)) return true;
	if (process.env.NODE_ENV !== 'production') {
		try {
			const { hostname } = new URL(origin);
			return hostname === 'localhost' || hostname === '127.0.0.1';
		} catch {
			return false;
		}
	}
	return false;
};

export const appCors = cors({
	allowHeaders: ['Content-Type', 'Authorization', 'X-Api-Key'],
	allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
	exposeHeaders: [
		'Retry-After',
		'X-Retry-After',
		'RateLimit-Reset',
		'RateLimit-Limit',
		'RateLimit-Remaining'
	],
	credentials: true,
	origin: (origin) => {
		if (!origin) return null;
		return isAllowedOrigin(origin) ? origin : null;
	}
});
