import type { Metadata } from 'next';

import { NotaDinasPdViewPage } from '@/features/umum/nota-dinas-pd/components/page/view';
import { TITLES } from '@/features/umum/nota-dinas-pd/constants';

export const metadata: Metadata = { title: TITLES.view };

export default function Page() {
	return <NotaDinasPdViewPage />;
}
