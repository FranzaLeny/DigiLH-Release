import { PangkatGolonganListPage } from '@/features/umum/pangkat-golongan/components/page/list';
import { TITLES } from '@/features/umum/pangkat-golongan/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <PangkatGolonganListPage />;
}
