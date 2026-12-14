import { PegawaiEditPage } from '@/features/umum/pegawai/components/page/edit';
import { TITLES } from '@/features/umum/pegawai/constants';

export const metadata = { title: TITLES.edit };

export default function Page() {
	return <PegawaiEditPage isModal />;
}
