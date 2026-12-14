import type { Metadata } from 'next';

import { RkaSubGiatRinciCreatePage } from '@/features/perencanaan/rka-sub-kegiatan-rinci/components/page/create';
import { TITLES } from '@/features/perencanaan/rka-sub-kegiatan-rinci/constants';

export const metadata: Metadata = { title: TITLES.create };

export default function Page() {
	return <RkaSubGiatRinciCreatePage isModal />;
}
