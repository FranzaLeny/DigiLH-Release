import type { Metadata } from 'next';

import { KategoriCreatePage } from '@/features/layanan/berita/components/page/kategori-create';
import { TITLES } from '@/features/layanan/berita/constants';

export const metadata: Metadata = { title: TITLES.kategoriCreate };

export default function Page() {
	return <KategoriCreatePage isModal />;
}
