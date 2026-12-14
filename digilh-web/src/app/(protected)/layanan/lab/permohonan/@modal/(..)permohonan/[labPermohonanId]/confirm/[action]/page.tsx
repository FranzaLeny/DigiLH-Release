import type { Metadata } from 'next';

import { PermohonanConfirmPage } from '@/features/layanan/lab-permohonan/components/page/confirm';
import { TITLES } from '@/features/layanan/lab-permohonan/constants';

export const metadata: Metadata = { title: TITLES.delete };

export default function Page() {
	return <PermohonanConfirmPage isModal />;
}
