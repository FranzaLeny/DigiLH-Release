import type { Metadata } from 'next';

import { PangkatGolonganConfirmPage } from '@/features/umum/pangkat-golongan/components/page/confirm';
import { TITLES } from '@/features/umum/pangkat-golongan/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <PangkatGolonganConfirmPage isModal />;
}
