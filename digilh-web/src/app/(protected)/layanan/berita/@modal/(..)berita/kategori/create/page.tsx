import type { Metadata } from 'next';

import { KategoriCreatePage } from '@/features/layanan/berita/components/page/kategori-create';

export const metadata: Metadata = { title: 'Tambah Kategori Berita' };

export default function Page() {
	return <KategoriCreatePage isModal />;
}
