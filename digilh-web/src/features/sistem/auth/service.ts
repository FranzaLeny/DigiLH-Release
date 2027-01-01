import { adminClient, emailOTPClient, usernameClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';

import { apiGet, apiPut, buildUrl } from '@/shared/lib/api-client';
import { cleanStorageKey, extractKeyFromPresignedUrl } from '@/shared/utils/storage';
import { deleteAvatar } from './actions';
import { ac, adminRoles, type Project, roles, type Statement, statements } from './auth-access';
import {
	ACCESS,
	ACTIONS,
	ACTIONS_PERMISSION,
	INITIAL_PROFILE_DEFAULT_VALUES,
	INITIAL_SIGNIN_DEFAULT_VALUES,
	INITIAL_USER_DEFAULT_VALUES,
	type UserAction
} from './constants';
import type { AuthUser, MePegawai } from './types';

export const getMePegawai = async (signal?: AbortSignal) => {
	return await apiGet<MePegawai | null>('/auth/me/pegawai', { signal });
};

export const authClient = createAuthClient({
	baseURL: buildUrl('/auth').toString(),
	fetchOptions: { credentials: 'include', disableSignal: false },
	sessionOptions: { refetchOnWindowFocus: true, refetchWhenOffline: true, refetchInterval: 60 * 15 },
	plugins: [usernameClient(), adminClient({ ac, roles: roles }), emailOTPClient()]
});

export const {
	signIn,
	signOut,
	useSession,
	changePassword,
	changeEmail,
	updateUser,
	getSession,
	listSessions,
	revokeSession,
	revokeSessions,
	emailOtp
} = authClient;

export const {
	banUser,
	createUser,
	getUser,
	listUsers,
	removeUser,
	unbanUser,
	impersonateUser,
	listUserSessions,
	stopImpersonating,
	checkRolePermission
} = authClient.admin;

export const parseRoles = (role?: string | null): string[] => {
	if (!role) return [];
	return role
		.split(',')
		.map((r) => r.trim())
		.filter(Boolean);
};

export const hasRole = (role: string | null | undefined, target: Role | readonly Role[]) => {
	const userRoleKeys = parseRoles(role);
	if (userRoleKeys.length === 0) return false;
	const targets = Array.isArray(target) ? target : [target];
	return userRoleKeys.some((r) => targets.includes(r));
};

export const isAdminRole = (role?: string | null) => hasRole(role, adminRoles);

export const getPermissions = <T extends Project>(project: T, role?: string | null) => {
	if (!role) return new Set<Statement<T>>();

	const userRoleKeys = parseRoles(role);
	const userRoles = userRoleKeys.map((r) => roles[r as keyof typeof roles]).filter(Boolean);
	const isAdmin = isAdminRole(role);
	if (isAdmin) {
		return new Set(statements[project]);
	}
	const permissions: Statement<T>[][] = [];
	userRoles.forEach((r) => {
		// @ts-expect-error
		const perms = r?.statements?.[project];
		if (perms) permissions.push(perms);
	});
	return new Set(permissions.flat());
};

export const getUserActions = ({ userRole }: { userRole?: string | null }) => {
	const permissions = getPermissions(ACCESS, userRole);
	const allowedActions = new Set<UserAction>();

	for (const action of ACTIONS) {
		const requiredPermission = ACTIONS_PERMISSION[action];
		if (permissions.has(requiredPermission)) {
			allowedActions.add(action);
		}
	}

	return allowedActions;
};

export const uploadAvatar = async (uploadUrl: string, file: File, oldKey?: string | null) => {
	await apiPut(uploadUrl, file, { headers: { 'Content-Type': file.type }, credentials: 'omit' });

	const key = extractKeyFromPresignedUrl(uploadUrl);
	const res = await authClient.updateUser({ image: key });
	if (oldKey && !res.error) {
		await deleteAvatar(cleanStorageKey(oldKey));
	}

	return res;
};

export const getDefaultSignInValues = (data?: { identifier?: string; tahun?: string | number }) => {
	if (!data) return INITIAL_SIGNIN_DEFAULT_VALUES;

	return {
		...INITIAL_SIGNIN_DEFAULT_VALUES,
		identifier: data.identifier ?? INITIAL_SIGNIN_DEFAULT_VALUES.identifier,
		tahun: data.tahun ?? INITIAL_SIGNIN_DEFAULT_VALUES.tahun
	};
};

export const getDefaultProfileValues = (data?: Partial<AuthUser> | null) => {
	if (!data) return INITIAL_PROFILE_DEFAULT_VALUES;

	return {
		...INITIAL_PROFILE_DEFAULT_VALUES,
		name: data.name,
		username: data.username,
		displayUsername: data.displayUsername
	};
};

export const getDefaultUserValues = (data?: AuthUser) => {
	if (!data) return INITIAL_USER_DEFAULT_VALUES;
	return {
		name: data.name,
		email: data.email,
		role: data.role ? (data.role.split(',').filter(Boolean) as Role[]) : [],
		emailVerified: data.emailVerified,
		username: data.username,
		displayUsername: data.displayUsername
	};
};

export type ErrorCode = keyof typeof authClient.$ERROR_CODES;
