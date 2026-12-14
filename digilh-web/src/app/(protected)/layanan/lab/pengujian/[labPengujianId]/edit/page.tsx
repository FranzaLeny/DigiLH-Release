import type { Metadata } from 'next';

import { PengujianEditPage } from '@/features/layanan/lab-pengujian/components/page/edit';
import { TITLES } from '@/features/layanan/lab-pengujian/constants';

export const metadata: Metadata = { title: TITLES.edit };

export default function Page() {
	return <PengujianEditPage />;
}
