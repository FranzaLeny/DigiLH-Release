import type { Metadata } from 'next';

import { DashboardPage } from '@/features/sistem/dashboard/components/page/dashboard';
import { TITLES } from '@/features/sistem/site-settings/constants';

export const metadata: Metadata = { title: TITLES.dashboard };

export default function Page() {
	return <DashboardPage />;
}
