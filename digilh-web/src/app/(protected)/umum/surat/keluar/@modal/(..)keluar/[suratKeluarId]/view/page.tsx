import { SuratKeluarViewPage } from '@/features/umum/surat-keluar/components/page/view';
import { TITLES } from '@/features/umum/surat-keluar/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <SuratKeluarViewPage isModal />;
}
