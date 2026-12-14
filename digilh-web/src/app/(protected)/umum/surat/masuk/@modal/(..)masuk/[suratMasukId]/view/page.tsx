import { SuratMasukViewPage } from '@/features/umum/surat-masuk/components/page/view';
import { TITLES } from '@/features/umum/surat-masuk/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <SuratMasukViewPage isModal />;
}
