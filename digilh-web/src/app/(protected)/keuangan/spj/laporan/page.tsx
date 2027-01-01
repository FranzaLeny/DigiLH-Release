import type { Metadata } from 'next';

import { SpjLaporanPage } from '@/features/keuangan/spj/components/page/spj-laporan-page';
import { TITLES } from '@/features/keuangan/spj/constants';

export const metadata: Metadata = { title: TITLES.laporan };

export default function Page() {
	return <SpjLaporanPage />;
}
