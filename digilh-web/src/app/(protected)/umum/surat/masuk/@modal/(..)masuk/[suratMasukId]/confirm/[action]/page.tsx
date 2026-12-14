import type { Metadata } from 'next';

import { SuratMasukConfirmPage } from '@/features/umum/surat-masuk/components/page/confirm';
import { TITLES } from '@/features/umum/surat-masuk/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <SuratMasukConfirmPage isModal />;
}
