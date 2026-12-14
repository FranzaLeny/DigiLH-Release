import type { Metadata } from 'next';

import { PermohonanCreatePage } from '@/features/layanan/lab-permohonan/components/page/create';
import { TITLES } from '@/features/layanan/lab-permohonan/constants';

export const metadata: Metadata = { title: TITLES.create };

export default function Page() {
	return <PermohonanCreatePage />;
}
