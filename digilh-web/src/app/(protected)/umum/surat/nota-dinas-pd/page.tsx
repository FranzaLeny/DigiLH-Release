import type { Metadata } from 'next';

import { NotaDinasPdListPage } from '@/features/umum/nota-dinas-pd/components/page/list';
import { TITLES } from '@/features/umum/nota-dinas-pd/constants';

export const metadata: Metadata = { title: TITLES.list };

export default function Page() {
	return <NotaDinasPdListPage />;
}
