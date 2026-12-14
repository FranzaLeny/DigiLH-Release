import type { Metadata } from 'next';

import { PermohonanViewPage } from '@/features/layanan/lab-permohonan/components/page/view';
import { TITLES } from '@/features/layanan/lab-permohonan/constants';

export const metadata: Metadata = { title: TITLES.view };

export default function Page() {
	return <PermohonanViewPage isModal />;
}
