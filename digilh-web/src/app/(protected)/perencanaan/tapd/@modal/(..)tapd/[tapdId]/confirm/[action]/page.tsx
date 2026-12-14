import type { Metadata } from 'next';

import { TapdConfirmPage } from '@/features/perencanaan/tapd/components/page/confirm';
import { TITLES } from '@/features/perencanaan/tapd/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <TapdConfirmPage isModal />;
}
