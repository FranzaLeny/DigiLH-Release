import { LabMetodeEditPage } from '@/features/layanan/lab-parameter/components/page/metode-edit';
import { TITLES } from '@/features/layanan/lab-parameter/constants';

export const metadata = { title: TITLES.editMetode };

export default function Page() {
	return <LabMetodeEditPage isModal />;
}
