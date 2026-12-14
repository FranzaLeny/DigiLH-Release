import type { Metadata } from 'next';

import { SkpdConfirmPage } from '@/features/umum/skpd/components/page/confirm';
import { TITLES } from '@/features/umum/skpd/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <SkpdConfirmPage isModal />;
}
