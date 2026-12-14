import type { Metadata } from 'next';

import { RekapPerjalananDinasPage } from '@/features/umum/perjalanan-dinas/components/page/rekap';
import { TITLE_REKAP } from '@/features/umum/perjalanan-dinas/constants';

export const metadata: Metadata = { title: TITLE_REKAP };

export default function Page() {
	return <RekapPerjalananDinasPage />;
}
