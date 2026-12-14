import type { Metadata } from 'next';

import { ViewPage } from '@/features/layanan/pengaduan/components/page/view';
import { TITLES } from '@/features/layanan/pengaduan/constants';

export const metadata: Metadata = { title: TITLES.view };

export default function Page() {
	return <ViewPage />;
}
