import { SuratPengantarViewPage } from '@/features/umum/surat-pengantar/components/page/view';
import { TITLES } from '@/features/umum/surat-pengantar/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <SuratPengantarViewPage isModal />;
}
