import type { Metadata } from 'next';

import { BeritaEditPage } from '@/features/layanan/berita/components/page/edit';
import { TITLES } from '@/features/layanan/berita/constants';

export const metadata: Metadata = { title: TITLES.edit };

export default function Page() {
	return <BeritaEditPage />;
}
