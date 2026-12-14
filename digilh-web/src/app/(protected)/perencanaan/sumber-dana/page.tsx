import { SumberDanaListPage } from '@/features/perencanaan/sumber-dana/components/page/list';
import { TITLES } from '@/features/perencanaan/sumber-dana/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <SumberDanaListPage />;
}
