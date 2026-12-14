import type { Metadata } from 'next';

import { TahapanConfirmPage } from '@/features/perencanaan/tahapan/components/page/confirm';
import { TITLES } from '@/features/perencanaan/tahapan/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <TahapanConfirmPage isModal />;
}
