import type { Metadata } from 'next';

import { StandarHargaConfirmPage } from '@/features/perencanaan/standar-harga/components/page/confirm';
import { TITLES } from '@/features/perencanaan/standar-harga/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <StandarHargaConfirmPage isModal />;
}
