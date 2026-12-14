import { PenomoranViewPage } from '@/features/umum/penomoran/components/page/view';
import { TITLES } from '@/features/umum/penomoran/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <PenomoranViewPage isModal />;
}
