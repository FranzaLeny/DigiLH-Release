import type { Metadata } from 'next';

import { LabBakuMutuConfirmPage } from '@/features/layanan/lab-parameter/components/page/baku-mutu-confirm';
import { TITLES } from '@/features/layanan/lab-parameter/constants';

export const metadata: Metadata = { title: TITLES.confirmBakuMutu };

export default function Page() {
	return <LabBakuMutuConfirmPage isModal />;
}
