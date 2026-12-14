import type { Metadata } from 'next';

import { BeritaCreatePage } from '@/features/layanan/berita/components/page/create';
import { TITLES } from '@/features/layanan/berita/constants';

export const metadata: Metadata = { title: TITLES.create };

export default function Page() {
	return <BeritaCreatePage />;
}
