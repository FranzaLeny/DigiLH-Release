import { PangkatGolonganCreatePage } from '@/features/umum/pangkat-golongan/components/page/create';
import { TITLES } from '@/features/umum/pangkat-golongan/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <PangkatGolonganCreatePage isModal />;
}
