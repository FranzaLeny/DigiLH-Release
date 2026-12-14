import { RkaSkpdListPage } from '@/features/perencanaan/rka-skpd/components/page/list';
import { TITLES } from '@/features/perencanaan/rka-skpd/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <RkaSkpdListPage />;
}
