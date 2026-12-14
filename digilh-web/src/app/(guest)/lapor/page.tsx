import type { Metadata } from 'next';

import { LaporPage } from '@/features/layanan/pengaduan/components/page/lapor';

export const metadata: Metadata = {
	title: 'Layanan Pengaduan',
	description: 'Sampaikan aspirasi dan pengaduan Anda'
};

export default function Page() {
	return <LaporPage />;
}
