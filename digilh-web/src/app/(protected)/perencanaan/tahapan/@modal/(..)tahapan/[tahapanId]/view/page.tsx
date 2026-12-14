import { TahapanViewPage } from '@/features/perencanaan/tahapan/components/page/view';
import { TITLES } from '@/features/perencanaan/tahapan/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <TahapanViewPage isModal />;
}
