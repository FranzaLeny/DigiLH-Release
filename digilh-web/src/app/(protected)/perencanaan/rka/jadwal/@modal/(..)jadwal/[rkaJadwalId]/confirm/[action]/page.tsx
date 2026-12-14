import type { Metadata } from 'next';

import { RkaJadwalConfirmPage } from '@/features/perencanaan/rka-jadwal/components/page/confirm';
import { TITLES } from '@/features/perencanaan/rka-jadwal/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <RkaJadwalConfirmPage isModal />;
}
