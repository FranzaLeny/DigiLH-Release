import { RkaJadwalExtendPage } from '@/features/perencanaan/rka-jadwal/components/page/extend';
import { TITLES } from '@/features/perencanaan/rka-jadwal/constants';

export const metadata = { title: TITLES.extend };

export default function Page() {
	return <RkaJadwalExtendPage isModal />;
}
