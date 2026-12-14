import type { Metadata } from 'next';

import { DokumenPublikListPage } from '@/features/layanan/dokumen-publik/components/page/list';
import { TITLES } from '@/features/layanan/dokumen-publik/constants';

export const metadata: Metadata = { title: TITLES.list };

export default function Page() {
	return <DokumenPublikListPage />;
}
