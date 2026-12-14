import type { Metadata } from 'next';

import { ListPage } from '@/features/layanan/pengaduan/components/page/list';
import { TITLES } from '@/features/layanan/pengaduan/constants';

export const metadata: Metadata = { title: TITLES.list };

export default function Page() {
	return <ListPage />;
}
