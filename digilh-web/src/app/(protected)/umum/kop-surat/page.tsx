import { KopSuratListPage } from '@/features/umum/kop-surat/components/page/list';
import { TITLES } from '@/features/umum/kop-surat/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <KopSuratListPage />;
}
