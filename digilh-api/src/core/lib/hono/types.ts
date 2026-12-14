export interface SessionUser {
	userId: string;
	username: string;
	image: string;
	role?: string;
	hasPermission?: boolean;
}

interface UserVariables {
	session: SessionUser;
}

export interface AppEnv {
	Variables: UserVariables;
}
