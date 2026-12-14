// POST /auth/sign-in/username
export type LoginByUsernamePayload = { username: string; password: string; rememberMe?: boolean };
// POST /auth/sign-in/email
export type LoginByEmailPayload = { email: string; password: string; rememberMe?: boolean };
// POST /auth/sign-in/*
export type LoginResponse = { redirect: boolean; token: string; url: string; user: User };

// HTTP 429 /auth/sign-in/* error metadata
export type AuthRateLimitErrorMetadata = {
	status?: number;
	errorCode?: string;
	retryAfter?: number;
	retryAt?: string;
};

// GET /auth/get-session
export type ResponseGetSession = { session: Session; user: User };

interface User {
	name: string;
	email: string;
	emailVerified: boolean;
	image: string | null;
	createdAt: string;
	updatedAt: string;
	role: string;
	banned: boolean;
	banReason: string | null;
	banExpires: string | null;
	username: string;
	displayUsername: string | null;
	id: string;
}

interface Session {
	expiresAt: string;
	token: string;
	createdAt: string;
	updatedAt: string;
	ipAddress: string;
	userAgent: string;
	userId: string;
	impersonatedBy: null;
	id: string;
}

export type SignOutResponse = { success: boolean };
