import { LabBakuMutuViewPage } from '@/features/layanan/lab-parameter/components/page/baku-mutu-view';
import { TITLES } from '@/features/layanan/lab-parameter/constants';

export const metadata = { title: TITLES.viewBakuMutu };

export default function Page() {
	return <LabBakuMutuViewPage isModal />;
}
