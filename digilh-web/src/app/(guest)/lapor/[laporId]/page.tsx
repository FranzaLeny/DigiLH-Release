import type { Metadata } from 'next';

import { PengaduanReportPage } from '@/features/layanan/pengaduan/components/page/report';
import { TITLES } from '@/features/layanan/pengaduan/constants';
import { NO_INDEX_ROBOTS } from '@/shared/config/app-config';

export const metadata: Metadata = {
	title: TITLES.guestForm,
	description: 'Formulir Pengaduan Dugaan Pencemaran dan/atau Perusakan Lingkungan Hidup',
	robots: NO_INDEX_ROBOTS
};

export default function Page() {
	return <PengaduanReportPage />;
}
