import { PegawaiListPage } from '@/features/umum/pegawai/components/page/list';
import { TITLES } from '@/features/umum/pegawai/constants';

export const metadata = { title: TITLES.list };

export default function Page() {
	return <PegawaiListPage />;
}
