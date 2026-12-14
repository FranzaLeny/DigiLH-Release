import type { SkpdListItem } from '@/features/umum/skpd/types';

export type AuthUserRow = {
	id: string;
	createdAt: Date;
	updatedAt: Date;
	email: string;
	emailVerified: boolean;
	name: string;
	username?: string | null;
	displayUsername?: string | null;
	image?: string | null;
	banned?: boolean | null;
	role?: string | null;
	banReason?: string | null;
	banExpires?: Date | null;
	mustChangePassword?: boolean;
};

export type AuthUser = AuthUserRow;

export type AuthUserCreateInput = Pick<AuthUserRow, 'name' | 'email' | 'role' | 'username'> & {
	password?: string;
};

export type AuthUserUpdateInput = Partial<AuthUserCreateInput>;

export type AuthUserListItem = Pick<
	AuthUserRow,
	'id' | 'name' | 'email' | 'role' | 'username' | 'banned'
>;

export type AuthSession = {
	id: string;
	createdAt: Date;
	updatedAt: Date;
	userId: string;
	expiresAt: Date;
	token: string;
	ipAddress?: string | null;
	userAgent?: string | null;
	impersonatedBy?: string | null;
};

export type MePegawai = {
	id: string;
	skpdId: string;
	namaSkpd: string;
	nama: string;
	namaTanpaGelar: string;
	nip: string | null;
	jabatan: string | null;
	unitId: string | null;
	namaUnit: string | null;
	skpd: SkpdListItem | null;
};
