import { SuratKeluarEditPage } from '@/features/umum/surat-keluar/components/page/edit';
import { TITLES } from '@/features/umum/surat-keluar/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <SuratKeluarEditPage isModal />;
}
