import { PresensiPengaturanDetailPage } from '@/features/umum/presensi/components/page/pengaturan-detail';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.detail };

export default function Page() {
	return <PresensiPengaturanDetailPage isModal />;
}
