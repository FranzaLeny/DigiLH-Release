import { SuratKlasifikasiViewPage } from '@/features/umum/klasifikasi-surat/components/page/view';
import { TITLES } from '@/features/umum/klasifikasi-surat/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <SuratKlasifikasiViewPage isModal />;
}
