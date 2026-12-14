import type { Metadata } from 'next';

import { DokumenPublikViewPage } from '@/features/layanan/dokumen-publik/components/page/view';
import { TITLES } from '@/features/layanan/dokumen-publik/constants';

export const metadata: Metadata = { title: TITLES.view };

export default function Page() {
	return <DokumenPublikViewPage isModal />;
}
