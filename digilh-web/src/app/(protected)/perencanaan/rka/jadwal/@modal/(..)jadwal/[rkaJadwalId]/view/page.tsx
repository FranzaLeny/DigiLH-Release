import { RkaJadwalViewPage } from '@/features/perencanaan/rka-jadwal/components/page/view';
import { TITLES } from '@/features/perencanaan/rka-jadwal/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <RkaJadwalViewPage isModal />;
}
