import { SuratMasukTandaTerimaPage } from '@/features/umum/surat-masuk/components/page/tanda-terima';
import { TITLES } from '@/features/umum/surat-masuk/constants';

export const metadata = { title: TITLES.tandaTerima };

export default function Page() {
	return <SuratMasukTandaTerimaPage />;
}
