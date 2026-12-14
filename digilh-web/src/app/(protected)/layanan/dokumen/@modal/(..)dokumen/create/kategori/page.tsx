import type { Metadata } from 'next';

import { KategoriDokumenCreatePage } from '@/features/layanan/dokumen-publik/components/page/kategori-create';
import { TITLES } from '@/features/layanan/dokumen-publik/constants';

export const metadata: Metadata = { title: TITLES.createKategori };

export default function Page() {
	return <KategoriDokumenCreatePage isModal />;
}
