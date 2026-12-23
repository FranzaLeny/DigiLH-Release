import type { Metadata } from 'next';

import { NotaDinasPdEditPage } from '@/features/umum/nota-dinas-pd/components/page/edit';
import { TITLES } from '@/features/umum/nota-dinas-pd/constants';

export const metadata: Metadata = { title: TITLES.edit };

export default function Page() {
	return <NotaDinasPdEditPage />;
}
