import type { Metadata } from 'next';

import { NotaDinasPdCopyPage } from '@/features/umum/nota-dinas-pd/components/page/copy';
import { TITLES } from '@/features/umum/nota-dinas-pd/constants';

export const metadata: Metadata = { title: TITLES.copy };

export default function Page() {
	return <NotaDinasPdCopyPage />;
}
