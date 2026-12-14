import type { Metadata } from 'next';

import { PerjalananDinasConfirmPage } from '@/features/umum/perjalanan-dinas/components/page/confirm';
import { TITLES } from '@/features/umum/perjalanan-dinas/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <PerjalananDinasConfirmPage isModal />;
}
