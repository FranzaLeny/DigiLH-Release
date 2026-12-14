import { PenomoranListPage } from '@/features/umum/penomoran/components/page/list';
import { TITLES } from '@/features/umum/penomoran/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <PenomoranListPage />;
}
