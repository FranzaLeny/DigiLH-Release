import type { Metadata } from 'next';

import { RkaSubGiatRinciListPage } from '@/features/perencanaan/rka-sub-kegiatan-rinci/components/page/list';
import { TITLES } from '@/features/perencanaan/rka-sub-kegiatan-rinci/constants';

export const metadata: Metadata = { title: TITLES.list };

export default function Page() {
	return <RkaSubGiatRinciListPage />;
}
