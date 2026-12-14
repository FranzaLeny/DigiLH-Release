import type { Metadata } from 'next';

import { SuratKlasifikasiConfirmPage } from '@/features/umum/klasifikasi-surat/components/page/confirm';
import { TITLES } from '@/features/umum/klasifikasi-surat/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <SuratKlasifikasiConfirmPage isModal />;
}
