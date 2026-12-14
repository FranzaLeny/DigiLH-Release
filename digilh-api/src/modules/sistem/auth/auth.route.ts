import { auth } from '@core/lib/auth';
import factory from '@core/lib/hono/factory';
import { buildRateLimitPayload, parseRetryAfterSeconds } from '@core/lib/hono/rate-limit';

import { getPegawaiByUserHandler } from './auth.controller';

const route = factory.createApp();

route.get('/me/pegawai', ...getPegawaiByUserHandler);

route.on(['POST', 'GET'], '/*', async (c) => {
	const response = await auth.handler(c.req.raw);
	if (response.status !== 429) {
		return response;
	}

	const retryAfterHeader =
		response.headers.get('X-Retry-After') ?? response.headers.get('Retry-After');
	const retryAfterSeconds = parseRetryAfterSeconds(retryAfterHeader, 60);
	const scope = c.req.path.includes('/sign-in/') ? 'login' : 'default';
	const payload = buildRateLimitPayload(retryAfterSeconds, scope);

	const headers = new Headers(response.headers);
	headers.delete('content-length');
	headers.set('Content-Type', 'application/json; charset=utf-8');
	headers.set('Retry-After', String(payload.retryAfter));
	headers.set('X-Retry-After', String(payload.retryAfter));

	return new Response(JSON.stringify(payload), {
		status: 429,
		statusText: 'Too Many Requests',
		headers
	});
});

export const authRoutes = route;
