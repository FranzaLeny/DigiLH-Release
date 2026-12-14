import { PresensiHariLiburListPage } from '@/features/umum/presensi/components/page/hari-libur-page';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.hariLibur };

export default function Page() {
	return <PresensiHariLiburListPage />;
}
