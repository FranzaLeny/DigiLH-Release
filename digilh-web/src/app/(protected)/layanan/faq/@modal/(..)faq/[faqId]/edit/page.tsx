import type { Metadata } from 'next';

import { FaqEditPage } from '@/features/layanan/faq/components/page/edit';
import { TITLES } from '@/features/layanan/faq/constants';

export const metadata: Metadata = { title: TITLES.edit };

export default function Page() {
	return <FaqEditPage isModal />;
}
