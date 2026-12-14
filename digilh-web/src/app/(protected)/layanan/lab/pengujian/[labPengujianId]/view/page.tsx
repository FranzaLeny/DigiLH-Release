import type { Metadata } from 'next';

import { PengujianViewPage } from '@/features/layanan/lab-pengujian/components/page/view';
import { TITLES } from '@/features/layanan/lab-pengujian/constants';

export const metadata: Metadata = { title: TITLES.view };

export default function Page() {
	return <PengujianViewPage />;
}
