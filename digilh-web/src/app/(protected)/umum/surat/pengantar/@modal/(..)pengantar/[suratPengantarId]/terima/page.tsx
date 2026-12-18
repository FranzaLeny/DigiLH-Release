import { SuratPengantarTerimaPage } from '@/features/umum/surat-pengantar/components/page/terima';
import { TITLES } from '@/features/umum/surat-pengantar/constants';

export const metadata = { title: TITLES.terima };

export default function Page() {
	return <SuratPengantarTerimaPage isModal />;
}
