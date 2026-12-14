import type { Metadata } from 'next';

import { FaqConfirmPage } from '@/features/layanan/faq/components/page/confirm';
import { TITLES } from '@/features/layanan/faq/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <FaqConfirmPage isModal />;
}
