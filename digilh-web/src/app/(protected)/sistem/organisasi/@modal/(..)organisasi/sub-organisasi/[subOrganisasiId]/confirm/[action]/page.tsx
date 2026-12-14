import type { Metadata } from 'next';

import { SubOrganisasiConfirmPage } from '@/features/sistem/organisasi/components/page/sub-organisasi-confirm-page';
import { TITLES } from '@/features/sistem/organisasi/constants';

export const metadata: Metadata = { title: TITLES.subOrganisasiConfirm };

export default function Page() {
	return <SubOrganisasiConfirmPage isModal />;
}
