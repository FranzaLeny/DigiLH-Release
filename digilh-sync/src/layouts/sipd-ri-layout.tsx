import type React from 'react';
import { Outlet } from 'react-router-dom';

export { useSipdRiSession } from '@/hooks/use-session';

export const SipdRiLayout: React.FC = () => {
	return <Outlet />;
};
