import type { Metadata } from 'next';

import { LabTitikPantauConfirmPage } from '@/features/layanan/lab-titik-pantau/components/page/confirm';
import { TITLES } from '@/features/layanan/lab-titik-pantau/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <LabTitikPantauConfirmPage isModal />;
}
