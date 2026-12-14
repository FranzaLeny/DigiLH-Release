import { KopSuratCreatePage } from '@/features/umum/kop-surat/components/page/create';
import { TITLES } from '@/features/umum/kop-surat/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <KopSuratCreatePage />;
}
