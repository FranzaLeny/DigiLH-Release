import { PresensiAbsenDetailPage } from '@/features/umum/presensi/components/page/absen-detail';
import { TITLES } from '@/features/umum/presensi/constants';

export const metadata = { title: TITLES.detail };

export default function Page() {
	return <PresensiAbsenDetailPage isModal />;
}
