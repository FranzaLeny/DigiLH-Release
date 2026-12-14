import { LabParameterEditPage } from '@/features/layanan/lab-parameter/components/page/edit';
import { TITLES } from '@/features/layanan/lab-parameter/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <LabParameterEditPage isModal />;
}
