import type { Metadata } from 'next';

import { DokumenPublikCreatePage } from '@/features/layanan/dokumen-publik/components/page/create';
import { TITLES } from '@/features/layanan/dokumen-publik/constants';

export const metadata: Metadata = { title: TITLES.create };

export default function Page() {
	return <DokumenPublikCreatePage isModal />;
}
