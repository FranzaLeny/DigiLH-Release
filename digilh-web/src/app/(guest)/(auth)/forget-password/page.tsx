import type { Metadata } from 'next';

import { ForgetPasswordPage } from '@/features/sistem/auth/components/page/forget-password';
import { TITLES } from '@/features/sistem/auth/constants';

export const metadata: Metadata = {
	description: TITLES.forgetPassword,
	title: TITLES.forgetPassword
};

export default function Page() {
	return <ForgetPasswordPage />;
}
