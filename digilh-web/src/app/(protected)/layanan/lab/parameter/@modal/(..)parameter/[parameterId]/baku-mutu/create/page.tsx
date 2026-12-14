import { LabBakuMutuCreatePage } from '@/features/layanan/lab-parameter/components/page/baku-mutu-create';
import { TITLES } from '@/features/layanan/lab-parameter/constants';

export const metadata = { title: TITLES.createBakuMutu };

export default function Page() {
	return <LabBakuMutuCreatePage isModal />;
}
