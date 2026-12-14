import { LabParameterCreatePage } from '@/features/layanan/lab-parameter/components/page/create';
import { TITLES } from '@/features/layanan/lab-parameter/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <LabParameterCreatePage isModal />;
}
