import type { Metadata } from 'next';

import { FaqListPage } from '@/features/layanan/faq/components/page/list';
import { TITLES } from '@/features/layanan/faq/constants';

export const metadata: Metadata = { title: TITLES.list };

export default function Page() {
	return <FaqListPage />;
}
