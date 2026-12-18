import { SuratPengantarCreatePage } from '@/features/umum/surat-pengantar/components/page/create';
import { TITLES } from '@/features/umum/surat-pengantar/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <SuratPengantarCreatePage isModal />;
}
