import { SuratPengantarConfirmPage } from '@/features/umum/surat-pengantar/components/page/confirm';
import { TITLES } from '@/features/umum/surat-pengantar/constants';

export const metadata = { title: TITLES.confirm };

export default function Page() {
	return <SuratPengantarConfirmPage isModal />;
}
