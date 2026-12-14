import type { Metadata } from 'next';

import { DokumenPublikEditPage } from '@/features/layanan/dokumen-publik/components/page/edit';
import { TITLES } from '@/features/layanan/dokumen-publik/constants';

export const metadata: Metadata = { title: TITLES.edit };

export default function Page() {
	return <DokumenPublikEditPage isModal />;
}
