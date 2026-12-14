import type { Metadata } from 'next';
import { Suspense } from 'react';

import { GuestProgramListPage } from '@/features/layanan/program/components/page/guest-program-list';
import { TITLES } from '@/features/layanan/program/constants';
import { PageLoading } from '@/shared/components/ui/loading';

export const metadata: Metadata = {
	title: TITLES.list,
	description:
		'Katalog agenda aksi strategis, konservasi lingkungan hidup, dan program prioritas Dinas Lingkungan Hidup Kabupaten Lembata.'
};

export default function Page() {
	return (
		<Suspense fallback={<PageLoading />}>
			<GuestProgramListPage />
		</Suspense>
	);
}
