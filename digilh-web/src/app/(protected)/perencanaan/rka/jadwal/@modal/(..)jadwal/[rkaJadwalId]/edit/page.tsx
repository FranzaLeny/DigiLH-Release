import { RkaJadwalEditPage } from '@/features/perencanaan/rka-jadwal/components/page/edit';
import { TITLES } from '@/features/perencanaan/rka-jadwal/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <RkaJadwalEditPage isModal />;
}
