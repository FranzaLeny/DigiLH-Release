import type { Metadata } from 'next';

import { PresensiAbsenConfirmPage } from '@/features/umum/presensi/components/page/absen-confirm';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata: Metadata = { title: TITLES.confirmAbsen };

export default function Page() {
	return <PresensiAbsenConfirmPage isModal />;
}
