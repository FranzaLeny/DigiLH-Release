import { LabMetodeListPage } from '@/features/layanan/lab-parameter/components/page/metode-list';
import { TITLES } from '@/features/layanan/lab-parameter/constants';

export const metadata = { title: TITLES.metode };

export default function Page() {
	return <LabMetodeListPage />;
}
