import { SuratKlasifikasiListPage } from '@/features/umum/klasifikasi-surat/components/page/list';
import { TITLES } from '@/features/umum/klasifikasi-surat/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <SuratKlasifikasiListPage />;
}
