import { LabBakuMutuListPage } from '@/features/layanan/lab-parameter/components/page/baku-mutu-list';
import { TITLES } from '@/features/layanan/lab-parameter/constants';

export const metadata = { title: TITLES.bakuMutu };

export default function Page() {
	return <LabBakuMutuListPage />;
}
