import { roles } from '@/features/sistem/auth/auth-access';

export const getRole = async () => {
	return Object.keys(roles) as Role[];
};
