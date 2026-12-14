import type { Metadata } from 'next';

import { PermohonanEditPage } from '@/features/layanan/lab-permohonan/components/page/edit';
import { TITLES } from '@/features/layanan/lab-permohonan/constants';

export const metadata: Metadata = { title: TITLES.edit };

export default function Page() {
	return <PermohonanEditPage isModal />;
}
