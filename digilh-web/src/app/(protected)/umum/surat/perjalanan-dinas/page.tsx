import { PerjalananDinasListPage } from '@/features/umum/perjalanan-dinas/components/page/list';
import { TITLES } from '@/features/umum/perjalanan-dinas/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <PerjalananDinasListPage />;
}
