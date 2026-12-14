import { SkpdEditPage } from '@/features/umum/skpd/components/page/edit';
import { TITLES } from '@/features/umum/skpd/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <SkpdEditPage isModal />;
}
