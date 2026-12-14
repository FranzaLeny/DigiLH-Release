import { SuratKlasifikasiEditPage } from '@/features/umum/klasifikasi-surat/components/page/edit';
import { TITLES } from '@/features/umum/klasifikasi-surat/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <SuratKlasifikasiEditPage isModal />;
}
