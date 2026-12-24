import type { Metadata } from 'next';

import { JenisNaskahConfirmPage } from '@/features/umum/penomoran/components/page/jenis-naskah-confirm';
import { JENIS_NASKAH_TITLES } from '@/features/umum/penomoran/constants';

export const metadata: Metadata = { title: JENIS_NASKAH_TITLES.confirm };

export default function Page() {
	return <JenisNaskahConfirmPage isModal />;
}
