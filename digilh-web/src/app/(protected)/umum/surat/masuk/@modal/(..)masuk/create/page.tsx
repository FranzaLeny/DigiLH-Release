import { SuratMasukCreatePage } from '@/features/umum/surat-masuk/components/page/create';
import { TITLES } from '@/features/umum/surat-masuk/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <SuratMasukCreatePage isModal />;
}
