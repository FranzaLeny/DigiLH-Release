import type { Metadata } from 'next';

import { PengaduanConfirmPage } from '@/features/layanan/pengaduan/components/page/confirm';
import { TITLES } from '@/features/layanan/pengaduan/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <PengaduanConfirmPage isModal />;
}
