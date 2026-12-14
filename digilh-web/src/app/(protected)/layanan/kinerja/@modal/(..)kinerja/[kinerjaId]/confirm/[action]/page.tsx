import type { Metadata } from 'next';

import { KinerjaConfirmPage } from '@/features/layanan/kinerja/components/page/confirm';
import { TITLES } from '@/features/layanan/kinerja/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <KinerjaConfirmPage isModal />;
}
