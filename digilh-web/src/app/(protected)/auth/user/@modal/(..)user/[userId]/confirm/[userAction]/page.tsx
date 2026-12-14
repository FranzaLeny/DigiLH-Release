import type { Metadata } from 'next';

import { UserConfirmPage } from '@/features/sistem/auth/components/page/user-confirm';
import { TITLES } from '@/features/sistem/auth/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <UserConfirmPage isModal />;
}
