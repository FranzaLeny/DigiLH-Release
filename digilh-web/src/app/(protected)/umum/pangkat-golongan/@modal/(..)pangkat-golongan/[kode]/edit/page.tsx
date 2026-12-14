import { PangkatGolonganEditPage } from '@/features/umum/pangkat-golongan/components/page/edit';
import { TITLES } from '@/features/umum/pangkat-golongan/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <PangkatGolonganEditPage isModal />;
}
