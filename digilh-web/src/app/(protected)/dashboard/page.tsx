import type { Metadata } from 'next';

import { DashboardPage } from '@/features/sistem/dashboard/components/page/dashboard';

export const metadata: Metadata = { title: 'Dashboard' };

export default function Page() {
	return <DashboardPage />;
}
