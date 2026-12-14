import type { Metadata } from 'next';

import { DokumenPublikConfirmPage } from '@/features/layanan/dokumen-publik/components/page/confirm';
import { TITLES } from '@/features/layanan/dokumen-publik/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <DokumenPublikConfirmPage isModal />;
}
