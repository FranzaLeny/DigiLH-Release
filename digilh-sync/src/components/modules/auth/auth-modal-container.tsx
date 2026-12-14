import type React from 'react';

import { useSession } from '@/hooks/use-session';

import { ApiAuthModal } from './api-auth-modal';
import { SipdPetaAuthModal } from './sipd-peta-auth-modal';
import { SipdRiAuthModal } from './sipd-ri-auth-modal';

export const AuthModalContainer: React.FC = () => {
	const { activeAuthModal, closeAuthModal } = useSession();

	return (
		<>
			<ApiAuthModal isOpen={activeAuthModal === 'api'} onClose={closeAuthModal} />
			<SipdRiAuthModal isOpen={activeAuthModal === 'ri'} onClose={closeAuthModal} />
			<SipdPetaAuthModal isOpen={activeAuthModal === 'peta'} onClose={closeAuthModal} />
		</>
	);
};
