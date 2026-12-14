import type { Metadata } from 'next';

import { AkunConfirmPage } from '@/features/perencanaan/akun/components/page/confirm';
import { TITLES } from '@/features/perencanaan/akun/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <AkunConfirmPage isModal />;
}
