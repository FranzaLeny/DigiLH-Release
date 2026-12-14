import type { Metadata } from 'next';

import { LabMetodeConfirmPage } from '@/features/layanan/lab-parameter/components/page/metode-confirm';
import { TITLES } from '@/features/layanan/lab-parameter/constants';

export const metadata: Metadata = { title: TITLES.confirmMetode };

export default function Page() {
	return <LabMetodeConfirmPage isModal />;
}
