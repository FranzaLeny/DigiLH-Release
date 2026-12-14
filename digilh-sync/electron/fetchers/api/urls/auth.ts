import type {
	LoginByEmailPayload,
	LoginByUsernamePayload,
	LoginResponse,
	ResponseGetSession,
	SignOutResponse
} from '@shared/types/api/auth';

import type { TypeGetApiUrls, TypePostApiUrls } from './types';

export type LoginBackendPayload = { username: string; email?: string; password: string };

export type EmptyRecord = Record<string, never>;

export type TypesGet = { getSession: { payload: EmptyRecord; response: ResponseGetSession } };

export type TypesPost = {
	signInEmail: { payload: LoginByEmailPayload; response: LoginResponse };
	signInUsername: { payload: LoginByUsernamePayload; response: LoginResponse };
	signOut: { payload: EmptyRecord; response: SignOutResponse };
};

export const getUrls: TypeGetApiUrls<TypesGet> = { getSession: { url: 'auth/get-session' } };

export const postUrls: TypePostApiUrls<TypesPost> = {
	signInEmail: { url: 'auth/sign-in/email' },
	signInUsername: { url: 'auth/sign-in/username' },
	signOut: { url: 'auth/sign-out' }
};
