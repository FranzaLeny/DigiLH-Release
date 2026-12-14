import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getServerSession } from '@/features/sistem/auth/actions';
import { AuthLayout } from '@/features/sistem/auth/components/common/auth';
import { NO_INDEX_ROBOTS } from '@/shared/config/app-config';

export const metadata: Metadata = { robots: NO_INDEX_ROBOTS };

export const instant = false;

export default async function Layout({ children }: { children: React.ReactNode }) {
	const session = await getServerSession();
	if (session?.user) {
		return redirect('/dashboard');
	}

	return <AuthLayout>{children}</AuthLayout>;
}
