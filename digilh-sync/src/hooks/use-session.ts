import { useContext } from 'react';

import { SessionContext, type SessionContextType } from '@/providers/session-context-provider';

export const useSession = (): SessionContextType & { sesssion: SessionContextType['session'] } => {
	const context = useContext(SessionContext);
	if (!context) {
		throw new Error('useSession must be used within a SessionContextProvider');
	}
	return { ...context, sesssion: context.session };
};

// Backward-compatibility alias hooks
export const useSipdRiSession = () => {
	const context = useSession();
	return {
		activeTahun: context.activeTahun,
		riToken: context.riSession?.token || '',
		riIdDaerah: context.riSession?.idDaerah || 0,
		riProfile: context.riSession
			? {
					id_user: context.riSession.idUser,
					nama_user: context.riSession.namaUser,
					id_skpd: context.riSession.idSkpd,
					nama_skpd: context.riSession.namaSkpd,
					...context.riSession.rawProfile
				}
			: null,
		isRiAuthenticated: context.isRiAuthenticated,
		openAuthModal: () => context.openAuthModal('ri'),
		closeAuthModal: context.closeAuthModal,
		checkSession: context.refetchRiSession
	};
};

export const useSipdPetaSession = () => {
	const context = useSession();
	return {
		activeTahun: context.activeTahun,
		petaToken: context.petaSession?.token || '',
		petaIdDaerah: context.petaSession?.idDaerah || 0,
		petaProfile: context.petaSession
			? {
					id_user: context.petaSession.idUser,
					nama_user: context.petaSession.namaUser,
					id_skpd: context.petaSession.idSkpd,
					nama_skpd: context.petaSession.namaSkpd,
					nama_role: context.petaSession.namaRole,
					...context.petaSession.rawProfile
				}
			: null,
		isPetaAuthenticated: context.isPetaAuthenticated,
		openAuthModal: () => context.openAuthModal('peta'),
		closeAuthModal: context.closeAuthModal,
		checkSession: context.refetchPetaSession
	};
};
