import type { Metadata } from 'next';
import { Suspense } from 'react';

import { GuestDocumentsPage } from '@/features/layanan/dokumen-publik/components/page/guest-documents';
import { TITLES } from '@/features/layanan/dokumen-publik/constants';
import { PageLoading } from '@/shared/components/ui/loading';

export const metadata: Metadata = {
	title: TITLES.list,
	description:
		'Katalog dan arsip digital keterbukaan informasi publik Dinas Lingkungan Hidup Kabupaten Lembata'
};

export default function Page() {
	return (
		<Suspense fallback={<PageLoading />}>
			<GuestDocumentsPage />
		</Suspense>
	);
}
