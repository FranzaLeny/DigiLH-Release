import { LabParameterListPage } from '@/features/layanan/lab-parameter/components/page/list';
import { TITLES } from '@/features/layanan/lab-parameter/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <LabParameterListPage />;
}
