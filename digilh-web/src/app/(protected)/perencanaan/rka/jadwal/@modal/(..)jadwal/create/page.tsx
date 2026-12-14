import { RkaJadwalCreatePage } from '@/features/perencanaan/rka-jadwal/components/page/create';
import { TITLES } from '@/features/perencanaan/rka-jadwal/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <RkaJadwalCreatePage isModal />;
}
