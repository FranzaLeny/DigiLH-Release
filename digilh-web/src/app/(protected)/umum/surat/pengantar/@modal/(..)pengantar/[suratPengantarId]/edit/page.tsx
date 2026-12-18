import { SuratPengantarEditPage } from '@/features/umum/surat-pengantar/components/page/edit';
import { TITLES } from '@/features/umum/surat-pengantar/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <SuratPengantarEditPage isModal />;
}
