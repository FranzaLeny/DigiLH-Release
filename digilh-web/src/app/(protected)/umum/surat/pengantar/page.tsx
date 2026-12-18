import { SuratPengantarListPage } from '@/features/umum/surat-pengantar/components/page/list';
import { TITLES } from '@/features/umum/surat-pengantar/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <SuratPengantarListPage />;
}
