import type { Metadata } from 'next';

import { BeritaListPage } from '@/features/layanan/berita/components/page/list';
import { TITLES } from '@/features/layanan/berita/constants';

export const metadata: Metadata = { title: TITLES.list };

export default function Page() {
	return <BeritaListPage />;
}
