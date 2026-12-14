import type { Metadata } from 'next';

import { PegawaiConfirmPage } from '@/features/umum/pegawai/components/page/confirm';
import { TITLES } from '@/features/umum/pegawai/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <PegawaiConfirmPage isModal />;
}
