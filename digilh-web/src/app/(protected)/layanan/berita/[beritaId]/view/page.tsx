import type { Metadata } from 'next';

import { BeritaViewPage } from '@/features/layanan/berita/components/page/view';
import { TITLES } from '@/features/layanan/berita/constants';

export const metadata: Metadata = { title: TITLES.view };

export default function Page() {
	return <BeritaViewPage />;
}
