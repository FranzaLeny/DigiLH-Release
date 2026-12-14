import type { Metadata } from 'next';

import { ProtectedLayoutContainer } from '@/features/sistem/site-settings/components/common/protected-layout-container';
import { NO_INDEX_ROBOTS } from '@/shared/config/app-config';

export const metadata: Metadata = { robots: NO_INDEX_ROBOTS };

export default function Layout({ children }: { children: React.ReactNode }) {
	return <ProtectedLayoutContainer>{children}</ProtectedLayoutContainer>;
}
