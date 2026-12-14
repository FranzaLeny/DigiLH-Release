import type { Metadata } from 'next';

import { FaqViewPage } from '@/features/layanan/faq/components/page/view';
import { TITLES } from '@/features/layanan/faq/constants';

export const metadata: Metadata = { title: TITLES.view };

export default function Page() {
	return <FaqViewPage isModal />;
}
