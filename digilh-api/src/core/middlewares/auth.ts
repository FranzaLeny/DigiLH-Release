import { createMiddleware } from 'hono/factory';

import { auth } from '@core/lib/auth';
import type { AppEnv, SessionUser } from '@core/lib/hono/types';

export type { AppEnv as AuthEnv, SessionUser };

import type { Context } from 'hono';

import { getRoleAccess, type StatementPermission } from '@core/lib/auth-access';
import { AppError } from '@core/utils/error';

export const authMiddleware = (
	permission?: StatementPermission,
	require?: { auth?: boolean; permission?: boolean } | boolean
) => {
	const requireAuth = typeof require === 'boolean' ? require : (require?.auth ?? true);
	const requirePermission = typeof require === 'boolean' ? require : (require?.permission ?? true);
	return createMiddleware(async (c: Context<AppEnv>, next) => {
		const sessionResult = await auth.api.getSession({ headers: c.req.raw.headers });
		const isAuthenticated = sessionResult?.session && sessionResult?.user;
		if (requireAuth && !isAuthenticated) {
			throw new AppError({
				message: 'Harap login terlebih dahulu.',
				errorCode: 'UNAUTHORIZED',
				statusCode: 401
			});
		} else if (permission && isAuthenticated) {
			const { hasPermission } = getRoleAccess(sessionResult?.user?.role || '', permission);
			if (requirePermission && !hasPermission) {
				throw new AppError({
					message: 'Anda tidak memiliki akses.',
					errorCode: 'FORBIDDEN',
					statusCode: 403
				});
			} else {
				const session: SessionUser = {
					userId: sessionResult.session.userId,
					username: sessionResult.user.username || '',
					role: sessionResult.user.role || '',
					hasPermission,
					image: sessionResult?.user?.image || ''
				};

				c.set('session', session);
				await next();
			}
		} else {
			c.set('session', {
				userId: sessionResult?.session?.userId || '',
				username: sessionResult?.user?.username || '',
				role: sessionResult?.user?.role || '',
				hasPermission: false,
				image: sessionResult?.user?.image || ''
			});
			await next();
		}
	});
};
