import type { Metadata } from 'next';

import { KopSuratConfirmPage } from '@/features/umum/kop-surat/components/page/confirm';
import { TITLES } from '@/features/umum/kop-surat/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <KopSuratConfirmPage isModal />;
}
