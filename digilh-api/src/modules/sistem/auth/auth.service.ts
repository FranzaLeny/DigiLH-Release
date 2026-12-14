import { findPegawaiByNip } from '@modules/umum/pegawai/pegawai.repository';

export interface UserSessionProfile {
	username: string;
	image?: string | null;
	userId: string;
}

export const getPegawaiByUser = async (session: UserSessionProfile) => {
	const pegawai = await findPegawaiByNip({ nip: session.username });
	if (!pegawai) return null;

	return {
		...pegawai,
		image: session.image || null,
		userId: session.userId,
		username: session.username
	};
};
