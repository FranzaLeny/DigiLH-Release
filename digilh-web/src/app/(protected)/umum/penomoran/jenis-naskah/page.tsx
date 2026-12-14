import type { Metadata } from 'next';

import { JenisNaskahListPage } from '@/features/umum/penomoran/components/page/jenis-naskah-list';
import { TITLES } from '@/features/umum/penomoran/constants';

export const metadata: Metadata = { title: `${TITLES.list} - Jenis Naskah` };

export default function Page() {
	return <JenisNaskahListPage />;
}
