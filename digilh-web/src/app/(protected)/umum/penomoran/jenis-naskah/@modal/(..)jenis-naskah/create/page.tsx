import type { Metadata } from 'next';

import { JenisNaskahCreatePage } from '@/features/umum/penomoran/components/page/jenis-naskah-create';
import { JENIS_NASKAH_TITLES } from '@/features/umum/penomoran/constants';

export const metadata: Metadata = { title: JENIS_NASKAH_TITLES.create };

export default function Page() {
	return <JenisNaskahCreatePage isModal />;
}
