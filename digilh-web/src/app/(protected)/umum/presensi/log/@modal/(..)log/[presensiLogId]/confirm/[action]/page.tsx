import type { Metadata } from 'next';

import { PresensiLogConfirmPage } from '@/features/umum/presensi/components/page/log-confirm';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata: Metadata = { title: TITLES.confirmLog };

export default function Page() {
	return <PresensiLogConfirmPage isModal />;
}
