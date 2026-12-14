import { PerjalananDinasCreatePage } from '@/features/umum/perjalanan-dinas/components/page/create';
import { TITLES } from '@/features/umum/perjalanan-dinas/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <PerjalananDinasCreatePage />;
}
