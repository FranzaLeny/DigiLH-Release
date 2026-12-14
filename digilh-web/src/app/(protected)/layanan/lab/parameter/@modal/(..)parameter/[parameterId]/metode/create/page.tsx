import { LabMetodeCreatePage } from '@/features/layanan/lab-parameter/components/page/metode-create';
import { TITLES } from '@/features/layanan/lab-parameter/constants';

export const metadata = { title: TITLES.createMetode };

export default function Page() {
	return <LabMetodeCreatePage isModal />;
}
