import type { Metadata } from 'next';

import { SuratKeluarConfirmPage } from '@/features/umum/surat-keluar/components/page/confirm';
import { TITLES } from '@/features/umum/surat-keluar/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <SuratKeluarConfirmPage isModal />;
}
