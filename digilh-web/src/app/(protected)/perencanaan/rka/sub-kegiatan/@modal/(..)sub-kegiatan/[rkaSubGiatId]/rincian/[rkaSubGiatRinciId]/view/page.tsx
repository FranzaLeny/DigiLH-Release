import type { Metadata } from 'next';

import { RkaSubGiatRinciViewPage } from '@/features/perencanaan/rka-sub-kegiatan-rinci/components/page/view';
import { TITLES } from '@/features/perencanaan/rka-sub-kegiatan-rinci/constants';

export const metadata: Metadata = { title: TITLES.view };

export default function Page() {
	return <RkaSubGiatRinciViewPage isModal />;
}
