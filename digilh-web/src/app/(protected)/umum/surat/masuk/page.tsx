import { SuratMasukListPage } from '@/features/umum/surat-masuk/components/page/list';
import { TITLES } from '@/features/umum/surat-masuk/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <SuratMasukListPage />;
}
