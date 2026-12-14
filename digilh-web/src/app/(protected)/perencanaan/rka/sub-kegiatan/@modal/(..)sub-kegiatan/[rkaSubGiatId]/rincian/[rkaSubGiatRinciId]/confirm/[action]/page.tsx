import type { Metadata } from 'next';

import { RkaSubGiatRinciConfirmPage } from '@/features/perencanaan/rka-sub-kegiatan-rinci/components/page/confirm';
import { TITLES } from '@/features/perencanaan/rka-sub-kegiatan-rinci/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <RkaSubGiatRinciConfirmPage isModal />;
}
