import type { Metadata } from 'next';

import { LayananPublikConfirmPage } from '@/features/layanan/layanan-publik/components/page/confirm';
import { TITLES } from '@/features/layanan/layanan-publik/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <LayananPublikConfirmPage isModal />;
}
