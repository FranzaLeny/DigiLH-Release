import { SuratKlasifikasiCreatePage } from '@/features/umum/klasifikasi-surat/components/page/create';
import { TITLES } from '@/features/umum/klasifikasi-surat/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <SuratKlasifikasiCreatePage isModal />;
}
