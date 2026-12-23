import type { Metadata } from 'next';

import { NotaDinasPdConfirmPage } from '@/features/umum/nota-dinas-pd/components/page/confirm';
import { TITLES } from '@/features/umum/nota-dinas-pd/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <NotaDinasPdConfirmPage />;
}
