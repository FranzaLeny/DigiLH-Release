import { apiKey } from '@better-auth/api-key';
import { expo } from '@better-auth/expo';
import { type BetterAuthOptions, betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { APIError, createAuthMiddleware } from 'better-auth/api';
import { expireCookie, setCookieCache } from 'better-auth/cookies';
import { admin as adminPlugin, bearer, emailOTP, username } from 'better-auth/plugins';

import * as schema from '@modules/schema';

import { ac, adminRoles, roles } from './auth-access';
import { db } from './db';
import { sendVerificationOTP } from './resend';

const disabledPaths = [
	'/change-email',
	'/verify-email',

	'/account-info',
	'/account/link',
	'/account/set-password',
	'/account/unlink',
	'/callback/{id}',
	'/delete-user/callback',
	'/delete-user',
	'/error',
	'/forget-password',
	'/get-access-token',
	'/link-social',
	'/list-accounts',
	'/ok',
	'/refresh-token',
	'/request-password-reset',
	'/reset-password/{token}',
	'/revoke-other-sessions',
	'/revoke-sessions',
	'/send-verification-email',
	'/sign-in/social',
	'/sign-up/email',
	'/unlink-account',
	'/verify-password'
];

const trustedOrigins = (process?.env?.TRUSTED_ORIGINS?.split(',') ?? [])
	.map((v) => v.trim())
	.filter(Boolean);

const cookieDomain = process.env.BETTER_AUTH_COOKIE_DOMAIN;
const cookieName = process.env.BETTER_AUTH_COOKIE_NAME;
const cookiePrefix = process.env.BETTER_AUTH_COOKIE_PREFIX;
const DEFAULT_USER_PASSWORD = process.env.DEFAULT_USER_PASSWORD || 'password';

const isDefaultPassword = (password: unknown): boolean =>
	typeof password === 'string' && (password === DEFAULT_USER_PASSWORD || password === 'password');

const options = {
	onAPIError: { throw: true },
	rateLimit: {
		window: 60,
		max: 120,
		storage: 'database',
		customRules: {
			'/revoke-session': false,
			'/admin/*': false,
			'/sign-in/*': { window: 60, max: 6 },
			'/sign-up/*': { window: 60 * 30, max: 5 },
			'/change-password': { window: 60 * 30, max: 5 },
			'/email-otp/*': { window: 60 * 30, max: 5 }
		}
	},
	basePath: '/auth',
	logger: { disabled: process.env.NODE_ENV !== 'development', disableColors: false },
	user: {
		changeEmail: { enabled: false },
		additionalFields: {
			searchName: { type: 'string', required: false, input: false },
			mustChangePassword: { type: 'boolean', required: false, defaultValue: false, input: false }
		}
	},
	database: drizzleAdapter(db, { provider: 'pg', schema }),
	advanced: {
		database: { generateId: 'uuid', defaultFindManyLimit: 100 },
		ipAddress: { ipAddressHeaders: ['cf-connecting-ip', 'x-real-ip', 'x-forwarded-for'] },
		// defaultCookieAttributes: {
		// 	secure: process.env.NODE_ENV === 'production',
		// 	httpOnly: true,
		// 	sameSite: 'lax',
		// 	domain: process?.env?.BETTER_AUTH_COOKIE_DOMAIN
		// },
		// crossSubDomainCookies: { enabled: Boolean(cookieDomain), domain: cookieDomain },
		cookies: { session_token: { name: cookieName, attributes: { domain: cookieDomain } } },
		cookiePrefix
	},
	disabledPaths,
	emailAndPassword: { enabled: true },
	hooks: {
		before: createAuthMiddleware(async (ctx) => {
			if (
				ctx.path === '/change-password' ||
				ctx.path === '/reset-password' ||
				ctx.path === '/email-otp/reset-password'
			) {
				const body = ctx.body as { newPassword?: unknown } | undefined;
				if (isDefaultPassword(body?.newPassword)) {
					throw new APIError('BAD_REQUEST', { message: 'Password baru terlalu umum.' });
				}
			}
		}),
		after: createAuthMiddleware(async (ctx) => {
			if (
				(ctx.path === '/sign-in/email' || ctx.path === '/sign-in/username') &&
				ctx.context.newSession
			) {
				const body = ctx.body as { password?: unknown } | undefined;

				const stillDefault = isDefaultPassword(body?.password);
				const currentFlag = Boolean(ctx.context.newSession.user.mustChangePassword);

				if (stillDefault !== currentFlag) {
					await ctx.context.internalAdapter.updateUser(ctx.context.newSession.user.id, {
						mustChangePassword: stillDefault
					});
					const updatedUser = { ...ctx.context.newSession.user, mustChangePassword: stillDefault };
					ctx.context.newSession.user = updatedUser;
					const returned = ctx.context.returned as { user?: Record<string, unknown> } | undefined;
					if (returned?.user) {
						returned.user.mustChangePassword = stillDefault;
					}
					const rememberMe = (ctx.body as { rememberMe?: unknown } | undefined)?.rememberMe;
					expireCookie(ctx, ctx.context.authCookies.sessionData);
					await setCookieCache(
						ctx,
						{ session: ctx.context.newSession.session, user: updatedUser },
						rememberMe === false
					);
				}
			}

			if (ctx.path === '/change-password' && ctx.context.session?.user.mustChangePassword) {
				await ctx.context.internalAdapter.updateUser(ctx.context.session.user.id, {
					mustChangePassword: false
				});
				const returned = ctx.context.returned as { user?: Record<string, unknown> } | undefined;
				if (returned?.user) {
					returned.user.mustChangePassword = false;
				}
				const activeSession = ctx.context.newSession ?? ctx.context.session;
				const updatedUser = { ...activeSession.user, mustChangePassword: false };
				if (ctx.context.newSession) {
					ctx.context.newSession.user = updatedUser;
				}
				const dontRememberMe = Boolean(
					await ctx.getSignedCookie(ctx.context.authCookies.dontRememberToken.name, ctx.context.secret)
				);
				expireCookie(ctx, ctx.context.authCookies.sessionData);
				await setCookieCache(
					ctx,
					{ session: activeSession.session, user: updatedUser },
					dontRememberMe
				);
			}
		})
	},

	session: {
		expiresIn: 60 * 60 * 4,
		updateAge: 60 * 60 * 1,
		cookieCache: { enabled: true, maxAge: 5 * 60 },
		preserveSessionInDatabase: true,
		storeSessionInDatabase: true,
		deferSessionRefresh: false
	},

	trustedOrigins: async (req) => {
		const origin = req?.headers?.get('origin');
		if (origin && process.env.NODE_ENV !== 'production' && !trustedOrigins.includes(origin)) {
			return [...trustedOrigins, origin];
		}
		return [...trustedOrigins];
	},

	plugins: [
		bearer(),

		adminPlugin({ ac, adminRoles, defaultRole: 'user', roles: roles }),
		username(),
		emailOTP({
			changeEmail: { enabled: true, verifyCurrentEmail: false },
			sendVerificationOTP: sendVerificationOTP,
			disableSignUp: true,
			overrideDefaultEmailVerification: true
		}),
		apiKey([
			// {
			// 	enableMetadata: true,
			// 	enableSessionForAPIKeys: true,
			// 	configId: 'digilh',
			// 	defaultPrefix: 'adm_',
			// 	rateLimit: { enabled: false }
			// 	// permissions: { defaultPermissions: apiKeyStatments }
			// },
			{
				enableMetadata: true,
				enableSessionForAPIKeys: true,
				defaultPrefix: 'usr_',
				configId: 'digilh',
				rateLimit: { enabled: true, maxRequests: 1000, timeWindow: 1000 * 60 * 60 }
			}
		]),
		// apiKey([
		// 	{
		// 		enableMetadata: true,
		// 		enableSessionForAPIKeys: true,
		// 		configId: 'digilh',
		// 		defaultPrefix: 'sipd_',
		// 		rateLimit: { enabled: false },
		// 		permissions: { defaultPermissions: apiKeyStatments }
		// 	}
		// ]),
		expo()
	]
} satisfies BetterAuthOptions;

export const authOptions = options;
export const auth = betterAuth({ ...options });
export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;
