import { LabTitikPantauViewPage } from '@/features/layanan/lab-titik-pantau/components/page/view';
import { TITLES } from '@/features/layanan/lab-titik-pantau/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <LabTitikPantauViewPage isModal />;
}
