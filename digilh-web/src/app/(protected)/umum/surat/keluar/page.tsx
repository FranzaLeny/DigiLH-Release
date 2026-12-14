import { SuratKeluarListPage } from '@/features/umum/surat-keluar/components/page/list';
import { TITLES } from '@/features/umum/surat-keluar/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <SuratKeluarListPage />;
}
