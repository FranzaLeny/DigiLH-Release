import type { Metadata } from 'next';

import { ProgramConfirmPage } from '@/features/layanan/program/components/page/confirm';
import { TITLES } from '@/features/layanan/program/constants';

export const metadata: Metadata = { title: TITLES.confirm };

export default function Page() {
	return <ProgramConfirmPage isModal />;
}
