import { KopSuratViewPage } from '@/features/umum/kop-surat/components/page/view';
import { TITLES } from '@/features/umum/kop-surat/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <KopSuratViewPage isModal />;
}
