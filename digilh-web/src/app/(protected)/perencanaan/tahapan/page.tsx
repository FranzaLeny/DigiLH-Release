import { TahapanListPage } from '@/features/perencanaan/tahapan/components/page/list';
import { TITLES } from '@/features/perencanaan/tahapan/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <TahapanListPage />;
}
