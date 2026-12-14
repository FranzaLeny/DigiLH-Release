import { AkunViewPage } from '@/features/perencanaan/akun/components/page/view';
import { TITLES } from '@/features/perencanaan/akun/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <AkunViewPage isModal />;
}
