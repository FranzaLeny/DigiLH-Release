import { LabBakuMutuEditPage } from '@/features/layanan/lab-parameter/components/page/baku-mutu-edit';
import { TITLES } from '@/features/layanan/lab-parameter/constants';

export const metadata = { title: TITLES.editBakuMutu };

export default function Page() {
	return <LabBakuMutuEditPage isModal />;
}
