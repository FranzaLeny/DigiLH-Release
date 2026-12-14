import { KinerjaViewPage } from '@/features/layanan/kinerja/components/page/view';
import { TITLES } from '@/features/layanan/kinerja/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <KinerjaViewPage isModal />;
}
