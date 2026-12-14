import type { Context } from 'hono';
import { createMiddleware } from 'hono/factory';

import { auth } from '@/core/lib/auth';
import type { StatementPermission } from '@/core/lib/auth-access';

import { forbidden, unauthorized } from '../utils/error';

const syncAuthMiddleware = (permission: StatementPermission) => {
	return createMiddleware(async (c: Context, next) => {
		const apiKeyHeader = c.req.raw.headers.get('x-api-key');
		if (!apiKeyHeader) {
			return unauthorized();
		}
		const data = await auth.api.verifyApiKey({
			body: {
				configId: 'digilh',
				key: apiKeyHeader, // required
				permissions: permission
			}
		});
		if (!data.valid) {
			return forbidden();
		}
		await next();
	});
};
export default syncAuthMiddleware;
