import type { Metadata } from 'next';

import { LaporPage } from '@/features/layanan/pengaduan/components/page/lapor';
import { TITLES } from '@/features/layanan/pengaduan/constants';

export const metadata: Metadata = {
	title: TITLES.guestList,
	description: 'Sampaikan aspirasi dan pengaduan Anda'
};

export default function Page() {
	return <LaporPage />;
}
