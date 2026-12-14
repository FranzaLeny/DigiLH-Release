import type { Metadata } from 'next';

import { ForgetPasswordPage } from '@/features/sistem/auth/components/page/forget-password';

export const metadata: Metadata = { description: 'Lupa Kata Sandi', title: 'Lupa Kata Sandi' };

export default function Page() {
	return <ForgetPasswordPage />;
}
