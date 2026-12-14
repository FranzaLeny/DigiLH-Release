import { KopSuratEditPage } from '@/features/umum/kop-surat/components/page/edit';
import { TITLES } from '@/features/umum/kop-surat/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <KopSuratEditPage />;
}
