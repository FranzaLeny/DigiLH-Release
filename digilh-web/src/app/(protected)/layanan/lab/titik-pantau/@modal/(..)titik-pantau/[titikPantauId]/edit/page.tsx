import { LabTitikPantauEditPage } from '@/features/layanan/lab-titik-pantau/components/page/edit';
import { TITLES } from '@/features/layanan/lab-titik-pantau/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <LabTitikPantauEditPage isModal />;
}
