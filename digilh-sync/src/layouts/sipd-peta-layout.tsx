import type React from 'react';
import { Outlet } from 'react-router-dom';

export { useSipdPetaSession } from '@/hooks/use-session';

export const SipdPetaLayout: React.FC = () => {
	return <Outlet />;
};
