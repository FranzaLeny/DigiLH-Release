import type { Metadata } from 'next';

import { LabParameterConfirmPage } from '@/features/layanan/lab-parameter/components/page/confirm';
import { TITLES } from '@/features/layanan/lab-parameter/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <LabParameterConfirmPage isModal />;
}
