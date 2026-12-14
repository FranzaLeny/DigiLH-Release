import { LabTitikPantauCreatePage } from '@/features/layanan/lab-titik-pantau/components/page/create';
import { TITLES } from '@/features/layanan/lab-titik-pantau/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <LabTitikPantauCreatePage isModal />;
}
