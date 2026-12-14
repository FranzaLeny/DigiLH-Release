import { RkaSkpdEditPage } from '@/features/perencanaan/rka-skpd/components/page/edit';
import { TITLES } from '@/features/perencanaan/rka-skpd/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <RkaSkpdEditPage isModal />;
}
