import type { Metadata } from 'next';

import { PresensiPengaturanConfirmPage } from '@/features/umum/presensi/components/page/pengaturan-confirm';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata: Metadata = { title: TITLES.confirmPengaturan };

export default function Page() {
	return <PresensiPengaturanConfirmPage isModal />;
}
