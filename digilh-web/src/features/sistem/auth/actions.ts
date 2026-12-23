'use server';

import { cookies } from 'next/headers';

import {
	deleteStorageFileAction,
	getStoragePresignedUrlAction
} from '@/features/sistem/storage/actions';
import type { PresignedRequestParams } from '@/features/sistem/storage/types';
import { apiGet } from '@/shared/lib/api-client';
import { cleanStorageKey } from '@/shared/utils/storage';
import type { AuthSession, AuthUser } from './types';

export const getUploadAvatarUrl = async (
	params: Omit<PresignedRequestParams<'profile'>, 'entity' | 'contentType'> & { type: string }
) => {
	try {
		return await getStoragePresignedUrlAction({
			entity: 'profile',
			contentType: params.type,
			data: params.data
		});
	} catch {
		return null;
	}
};

export const deleteAvatar = async (key: string) => {
	try {
		return await deleteStorageFileAction(cleanStorageKey(key), 'profile');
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
