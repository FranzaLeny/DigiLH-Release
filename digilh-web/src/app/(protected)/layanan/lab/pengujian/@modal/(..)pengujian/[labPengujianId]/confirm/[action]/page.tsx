import type { Metadata } from 'next';

import { PengujianConfirmPage } from '@/features/layanan/lab-pengujian/components/page/confirm';
import { TITLES } from '@/features/layanan/lab-pengujian/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <PengujianConfirmPage isModal />;
}
