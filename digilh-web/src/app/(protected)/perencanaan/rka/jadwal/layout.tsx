import { TITLES } from '@/features/perencanaan/rka-jadwal/constants';

export const metadata = { title: TITLES.list };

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
