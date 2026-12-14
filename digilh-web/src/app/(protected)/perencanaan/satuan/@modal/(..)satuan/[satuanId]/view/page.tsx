import { SatuanViewPage } from '@/features/perencanaan/satuan/components/page/view';
import { TITLES } from '@/features/perencanaan/satuan/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <SatuanViewPage isModal />;
}
