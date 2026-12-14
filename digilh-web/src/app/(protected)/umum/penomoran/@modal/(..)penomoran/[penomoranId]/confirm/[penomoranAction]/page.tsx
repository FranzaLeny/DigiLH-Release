import type { Metadata } from 'next';

import { PenomoranConfirmPage } from '@/features/umum/penomoran/components/page/confirm';
import { TITLES } from '@/features/umum/penomoran/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <PenomoranConfirmPage isModal />;
}
