import { SumberDanaViewPage } from '@/features/perencanaan/sumber-dana/components/page/view';
import { TITLES } from '@/features/perencanaan/sumber-dana/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <SumberDanaViewPage isModal />;
}
