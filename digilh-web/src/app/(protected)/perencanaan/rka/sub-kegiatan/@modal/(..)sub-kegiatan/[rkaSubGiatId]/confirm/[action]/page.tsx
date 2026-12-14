import type { Metadata } from 'next';

import { RkaSubGiatConfirmPage } from '@/features/perencanaan/rka-sub-kegiatan/components/page/confirm';
import { TITLES } from '@/features/perencanaan/rka-sub-kegiatan/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <RkaSubGiatConfirmPage isModal />;
}
