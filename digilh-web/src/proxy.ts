import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const SIGN_IN_PATH = '/sign-in';
const DEFAULT_AUTH_COOKIE_NAME = 'better-auth.session_token';

const isMatchingSessionCookie = (cookieName: string, tokenName: string) => {
	return (
		cookieName === tokenName ||
		cookieName === `__Secure-${tokenName}` ||
		cookieName === `__Host-${tokenName}` ||
		cookieName.startsWith(`${tokenName}.`) ||
		cookieName.startsWith(`__Secure-${tokenName}.`) ||
		cookieName.startsWith(`__Host-${tokenName}.`)
	);
};

export const proxy = async (request: NextRequest) => {
	const sessionTokenName = process.env.NEXT_AUTH_COOKIE_NAME || DEFAULT_AUTH_COOKIE_NAME;
	const hasSession = request.cookies
		.getAll()
		.some(
			(cookie) =>
				isMatchingSessionCookie(cookie.name, sessionTokenName) && Boolean(cookie.value?.trim())
		);
	const { pathname } = request.nextUrl;

	const isSignInPath = pathname.startsWith(SIGN_IN_PATH);

	if (!isSignInPath && !hasSession) {
		const url = new URL(SIGN_IN_PATH, request.url);

		if (!pathname.includes('confirm')) {
			const cbUrl = new URL(request.url);
			url.searchParams.set('callbackUrl', cbUrl.pathname + cbUrl.search);
		}
		return NextResponse.redirect(url);
	}

	return NextResponse.next();
};

export const config = {
	// WAJIB sinkron dengan PROTECTED_ROUTE_PREFIXES di src/shared/config/seo-config.ts
	matcher: [
		'/auth/:path*',
		'/dashboard/:path*',
		'/keuangan/:path*',
		'/layanan/:path*',
		'/perencanaan/:path*',
		'/profile/:path*',
		'/sistem/:path*',
		'/umum/:path*'
	]
};
