import { SuratKeluarCreatePage } from '@/features/umum/surat-keluar/components/page/create';
import { TITLES } from '@/features/umum/surat-keluar/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <SuratKeluarCreatePage isModal />;
}
