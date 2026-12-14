import type { Metadata } from 'next';

import { RkaSubGiatRinciEditPage } from '@/features/perencanaan/rka-sub-kegiatan-rinci/components/page/edit';
import { TITLES } from '@/features/perencanaan/rka-sub-kegiatan-rinci/constants';

export const metadata: Metadata = { title: TITLES.edit };

export default function Page() {
	return <RkaSubGiatRinciEditPage isModal />;
}
