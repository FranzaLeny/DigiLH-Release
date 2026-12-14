import { PangkatGolonganViewPage } from '@/features/umum/pangkat-golongan/components/page/view';
import { TITLES } from '@/features/umum/pangkat-golongan/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <PangkatGolonganViewPage isModal />;
}
