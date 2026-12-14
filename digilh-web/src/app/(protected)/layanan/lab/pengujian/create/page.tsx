import type { Metadata } from 'next';

import { PengujianCreatePage } from '@/features/layanan/lab-pengujian/components/page/create';
import { TITLES } from '@/features/layanan/lab-pengujian/constants';

export const metadata: Metadata = { title: TITLES.create };

export default function Page() {
	return <PengujianCreatePage />;
}
