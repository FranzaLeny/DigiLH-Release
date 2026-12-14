import type { Metadata } from 'next';

import { TITLES } from '@/features/perencanaan/tahapan/constants';

export const metadata: Metadata = { title: TITLES.list };

export default function Layout({
	children,
	modal
}: {
	children: React.ReactNode;
	modal: React.ReactNode;
}) {
	return (
		<>
			{children}
			{modal}
		</>
	);
}
