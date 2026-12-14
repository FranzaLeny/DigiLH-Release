import { PegawaiViewPage } from '@/features/umum/pegawai/components/page/view';
import { TITLES } from '@/features/umum/pegawai/constants';

export const metadata = { title: TITLES.view };

export default function Page() {
	return <PegawaiViewPage isModal />;
}
