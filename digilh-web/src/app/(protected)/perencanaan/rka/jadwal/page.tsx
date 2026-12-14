import { RkaJadwalListPage } from '@/features/perencanaan/rka-jadwal/components/page/list';
import { TITLES } from '@/features/perencanaan/rka-jadwal/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <RkaJadwalListPage />;
}
