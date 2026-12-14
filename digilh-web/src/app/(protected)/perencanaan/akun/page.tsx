import { AkunListPage } from '@/features/perencanaan/akun/components/page/list';
import { TITLES } from '@/features/perencanaan/akun/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <AkunListPage />;
}
