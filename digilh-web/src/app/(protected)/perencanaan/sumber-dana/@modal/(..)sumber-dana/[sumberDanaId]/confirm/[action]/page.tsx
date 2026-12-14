import type { Metadata } from 'next';

import { SumberDanaConfirmPage } from '@/features/perencanaan/sumber-dana/components/page/confirm';
import { TITLES } from '@/features/perencanaan/sumber-dana/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <SumberDanaConfirmPage isModal />;
}
