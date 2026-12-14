import { PegawaiCreatePage } from '@/features/umum/pegawai/components/page/create';
import { TITLES } from '@/features/umum/pegawai/constants';

export const metadata = { title: TITLES.create };

export default function Page() {
	return <PegawaiCreatePage isModal />;
}
