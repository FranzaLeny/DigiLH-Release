import { RkaSubGiatListPage } from '@/features/perencanaan/rka-sub-kegiatan/components/page/list';
import { TITLES } from '@/features/perencanaan/rka-sub-kegiatan/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <RkaSubGiatListPage />;
}
