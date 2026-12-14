import { SkpdViewPage } from '@/features/umum/skpd/components/page/view';
import { TITLES } from '@/features/umum/skpd/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <SkpdViewPage isModal />;
}
