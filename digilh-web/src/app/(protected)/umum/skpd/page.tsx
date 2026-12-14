import { SkpdListPage } from '@/features/umum/skpd/components/page/list';
import { TITLES } from '@/features/umum/skpd/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <SkpdListPage />;
}
