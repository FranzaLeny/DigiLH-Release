import { PresensiAbsenListPage } from '@/features/umum/presensi/components/page/absen-page';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.absen };

export default function Page() {
	return <PresensiAbsenListPage />;
}
