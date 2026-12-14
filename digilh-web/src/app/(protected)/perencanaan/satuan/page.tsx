import { SatuanListPage } from '@/features/perencanaan/satuan/components/page/list';
import { TITLES } from '@/features/perencanaan/satuan/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <SatuanListPage />;
}
