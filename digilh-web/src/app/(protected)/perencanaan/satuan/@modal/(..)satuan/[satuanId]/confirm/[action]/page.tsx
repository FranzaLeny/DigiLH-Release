import type { Metadata } from 'next';

import { SatuanConfirmPage } from '@/features/perencanaan/satuan/components/page/confirm';
import { TITLES } from '@/features/perencanaan/satuan/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <SatuanConfirmPage isModal />;
}
