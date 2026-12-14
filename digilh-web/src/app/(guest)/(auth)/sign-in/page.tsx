import type { Metadata } from 'next';

import { SignInPage } from '@/features/sistem/auth/components/page/sign-in';

export const metadata: Metadata = { description: 'Sign In', title: 'Sign In' };

export const instant = false;

export default function Page() {
	return <SignInPage />;
}
