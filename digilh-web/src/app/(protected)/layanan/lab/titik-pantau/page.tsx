import { LabTitikPantauListPage } from '@/features/layanan/lab-titik-pantau/components/page/list';
import { TITLES } from '@/features/layanan/lab-titik-pantau/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <LabTitikPantauListPage />;
}
