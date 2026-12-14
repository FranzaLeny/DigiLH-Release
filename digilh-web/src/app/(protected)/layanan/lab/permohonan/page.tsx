import type { Metadata } from 'next';

import { PermohonanListPage } from '@/features/layanan/lab-permohonan/components/page/list';
import { TITLES } from '@/features/layanan/lab-permohonan/constants';

export const metadata: Metadata = { title: TITLES.list };

export default function Page() {
	return <PermohonanListPage />;
}
