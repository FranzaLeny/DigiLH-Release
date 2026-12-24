import type { Metadata } from 'next';

import { JenisNaskahEditPage } from '@/features/umum/penomoran/components/page/jenis-naskah-edit';
import { JENIS_NASKAH_TITLES } from '@/features/umum/penomoran/constants';

export const metadata: Metadata = { title: JENIS_NASKAH_TITLES.edit };

export default function Page() {
	return <JenisNaskahEditPage isModal />;
}
