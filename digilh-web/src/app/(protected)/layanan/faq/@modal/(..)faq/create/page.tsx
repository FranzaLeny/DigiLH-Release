import type { Metadata } from 'next';

import { FaqCreatePage } from '@/features/layanan/faq/components/page/create';
import { TITLES } from '@/features/layanan/faq/constants';

export const metadata: Metadata = { title: TITLES.create };

export default function Page() {
	return <FaqCreatePage isModal />;
}
