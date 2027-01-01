import type { Metadata } from 'next';

import { SignInPage } from '@/features/sistem/auth/components/page/sign-in';
import { TITLES } from '@/features/sistem/auth/constants';

export const metadata: Metadata = { description: TITLES.signIn, title: TITLES.signIn };

export const instant = false;

export default function Page() {
	return <SignInPage />;
}
