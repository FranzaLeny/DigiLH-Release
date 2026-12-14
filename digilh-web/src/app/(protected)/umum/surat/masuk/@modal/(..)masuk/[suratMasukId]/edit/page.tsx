import { SuratMasukEditPage } from '@/features/umum/surat-masuk/components/page/edit';
import { TITLES } from '@/features/umum/surat-masuk/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <SuratMasukEditPage isModal />;
}
