import type { Metadata } from 'next';

import { JenisNaskahViewPage } from '@/features/umum/penomoran/components/page/jenis-naskah-view';
import { JENIS_NASKAH_TITLES } from '@/features/umum/penomoran/constants';

export const metadata: Metadata = { title: JENIS_NASKAH_TITLES.view };

export default function Page() {
	return <JenisNaskahViewPage isModal />;
}
