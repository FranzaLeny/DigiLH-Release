import type { Metadata } from 'next';

import { SpjLaporanPage } from '@/features/keuangan/spj/components/page/spj-laporan-page';

export const metadata: Metadata = { title: 'Laporan SPJ' };

export default function Page() {
	return <SpjLaporanPage />;
}
