import type { Metadata } from 'next';

import { PengujianListPage } from '@/features/layanan/lab-pengujian/components/page/list';
import { TITLES } from '@/features/layanan/lab-pengujian/constants';

export const metadata: Metadata = { title: TITLES.list };

export default function Page() {
	return <PengujianListPage />;
}
