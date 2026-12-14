import { LabParameterViewPage } from '@/features/layanan/lab-parameter/components/page/view';
import { TITLES } from '@/features/layanan/lab-parameter/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <LabParameterViewPage isModal />;
}
