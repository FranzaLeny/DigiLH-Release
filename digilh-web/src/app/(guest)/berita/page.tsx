import type { Metadata } from 'next';
import { Suspense } from 'react';

import { GuestNewsListPage } from '@/features/layanan/berita/components/page/guest-news-list';
import { TITLES } from '@/features/layanan/berita/constants';
import { PageLoading } from '@/shared/components/ui/loading';

export const metadata: Metadata = {
	title: TITLES.list,
	description:
		'Kumpulan artikel, liputan kegiatan lapangan, dan dokumentasi resmi Dinas Lingkungan Hidup Kabupaten Lembata.'
};

export default function Page() {
	return (
		<Suspense fallback={<PageLoading />}>
			<GuestNewsListPage />
		</Suspense>
	);
}
