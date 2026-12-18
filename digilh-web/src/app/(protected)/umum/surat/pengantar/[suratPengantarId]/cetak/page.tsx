import { SuratPengantarCetakPage } from '@/features/umum/surat-pengantar/components/page/cetak';
import { TITLES } from '@/features/umum/surat-pengantar/constants';

export const metadata = { title: TITLES.cetak };

export default function Page() {
	return <SuratPengantarCetakPage />;
}
