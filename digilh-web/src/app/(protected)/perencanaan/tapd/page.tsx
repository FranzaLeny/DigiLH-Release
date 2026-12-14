import { TapdListPage } from '@/features/perencanaan/tapd/components/page/list';
import { TITLES } from '@/features/perencanaan/tapd/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <TapdListPage />;
}
