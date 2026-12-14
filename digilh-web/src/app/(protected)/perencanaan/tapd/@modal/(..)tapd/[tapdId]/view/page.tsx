import { TapdViewPage } from '@/features/perencanaan/tapd/components/page/view';
import { TITLES } from '@/features/perencanaan/tapd/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <TapdViewPage isModal />;
}
