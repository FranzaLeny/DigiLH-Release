import { KinerjaListPage } from '@/features/layanan/kinerja/components/page/list';
import { TITLES } from '@/features/layanan/kinerja/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <KinerjaListPage />;
}
