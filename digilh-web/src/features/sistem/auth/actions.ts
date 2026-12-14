'use server';

import { cookies } from 'next/headers';

import { apiGet } from '@/shared/lib/api-client';
import {
	deleteFileR2,
	presignedPutUrlR2,
	type R2PresignedPutUrlsParams
} from '@/shared/lib/aws-sdk';
import { cleanStorageKey } from '@/shared/utils/storage';
import type { AuthSession, AuthUser } from './types';

export const getUploadAvatarUrl = async (
	params: Omit<R2PresignedPutUrlsParams<'profile'>, 'entity'>
) => {
	try {
		return await presignedPutUrlR2({ entity: 'profile', type: params.type, data: params.data });
	} catch {
		return null;
	}
};

export const deleteAvatar = async (key: string) => {
	try {
		return await deleteFileR2(cleanStorageKey(key));
	} catch {
		return null;
	}
};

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

export const getServerSession = async () => {
	try {
		const sessionTokenName = process.env.NEXT_AUTH_COOKIE_NAME;
		if (!sessionTokenName) {
			return null;
		}
		const nextCookie = await cookies();

		const cookieStore = nextCookie.getAll();
		let token = '';
		cookieStore.forEach((cookie) => {
			const isTokenName = isMatchingSessionCookie(cookie.name, sessionTokenName);

			if (isTokenName && cookie.value?.trim()) {
				token = cookie.value;
				return;
			}
		});
		if (token === '') {
			return null;
		}

		const res = await apiGet<{ session: AuthSession | undefined; user: AuthUser | undefined } | null>(
			'/auth/get-session',
			{ headers: { Authorization: `bearer ${token}` } }
		);
		return res;
	} catch {
		return null;
	}
};
