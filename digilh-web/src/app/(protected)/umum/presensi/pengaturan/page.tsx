import { PresensiPengaturanListPage } from '@/features/umum/presensi/components/page/pengaturan-list';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.settings };

export default function Page() {
	return <PresensiPengaturanListPage />;
}
